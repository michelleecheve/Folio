import { serve } from 'https://deno.land/std@0.177.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const authHeader = req.headers.get('Authorization')
    if (!authHeader) {
      return new Response(JSON.stringify({ error: 'No autorizado' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    )

    // Verificar JWT
    const { data: { user }, error: authError } = await supabase.auth.getUser(
      authHeader.replace('Bearer ', '')
    )
    if (authError || !user) {
      return new Response(JSON.stringify({ error: 'Token inválido' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    // Verificar créditos (esta acción SÍ consume crédito — es iniciada por el usuario)
    const creditosRes = await fetch(
      `${Deno.env.get('SUPABASE_URL')}/functions/v1/verify-credits`,
      {
        method: 'POST',
        headers: {
          Authorization: authHeader,
          'Content-Type': 'application/json',
        },
      }
    )
    const creditos = await creditosRes.json()
    if (!creditos.ok) {
      return new Response(JSON.stringify({ error: 'sin_creditos', disponibles: 0 }), {
        status: 429,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    // Obtener perfil y contexto del usuario
    const { data: profile } = await supabase
      .from('profiles')
      .select('nombre, idioma')
      .eq('id', user.id)
      .single()

    // Obtener startups para contexto
    const { data: startups } = await supabase
      .from('startups')
      .select('nombre, tipo')
      .eq('user_id', user.id)
      .eq('activo', true)
      .limit(3)

    const idioma = profile?.idioma ?? 'es'
    const nombre = profile?.nombre ?? 'emprendedor'
    const startupNombres = startups?.map((s) => s.nombre).join(', ') ?? ''

    const prompt = idioma === 'es'
      ? `Genera una afirmación positiva personalizada para ${nombre}, un emprendedor${startupNombres ? ` que trabaja en: ${startupNombres}` : ''}.

La afirmación debe:
- Estar en primera persona ("Yo soy...", "Yo tengo...", "Yo creo...")
- Ser específica para alguien construyendo un negocio
- Ser poderosa, concisa (máximo 2 oraciones)
- Inspirar acción, no solo sentirse bien
- Sonar natural, no genérica

Responde SOLO con la afirmación, sin comillas, sin explicaciones.`
      : `Generate a personalized positive affirmation for ${nombre}, an entrepreneur${startupNombres ? ` working on: ${startupNombres}` : ''}.

The affirmation must:
- Be in first person ("I am...", "I have...", "I create...")
- Be specific for someone building a business
- Be powerful and concise (max 2 sentences)
- Inspire action, not just feel-good
- Sound natural, not generic

Respond with ONLY the affirmation, no quotes, no explanations.`

    const geminiRes = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-lite:generateContent?key=${Deno.env.get('GEMINI_API_KEY')}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ role: 'user', parts: [{ text: prompt }] }],
          generationConfig: { maxOutputTokens: 150 },
        }),
      }
    )

    if (!geminiRes.ok) {
      return new Response(JSON.stringify({ error: 'Error al generar afirmación' }), {
        status: 502,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const data = await geminiRes.json()
    const texto = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() ?? ''

    // Guardar en tabla afirmaciones
    const { data: afirmacion, error: insertError } = await supabase
      .from('afirmaciones')
      .insert({
        user_id: user.id,
        texto,
        idioma,
        es_personalizada: true,
      })
      .select()
      .single()

    if (insertError) {
      // Si falla el guardado, igual devolvemos la afirmación generada
      return new Response(JSON.stringify({ ok: true, texto }), {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    return new Response(JSON.stringify({ ok: true, texto, afirmacion }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  } catch (err) {
    console.error('Error inesperado:', err)
    return new Response(JSON.stringify({ error: 'Error interno' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }
})
