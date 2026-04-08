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

    // Esta es llamada automática del sistema — NO consume créditos del usuario

    // Obtener perfil
    const { data: profile } = await supabase
      .from('profiles')
      .select('nombre, idioma, habilidades, meta_ingresos')
      .eq('id', user.id)
      .single()

    // Obtener startups activos
    const { data: startups } = await supabase
      .from('startups')
      .select('nombre, tipo, descripcion')
      .eq('user_id', user.id)
      .eq('activo', true)

    // Obtener cursos ya registrados para no repetir
    const { data: cursosExistentes } = await supabase
      .from('cursos')
      .select('nombre')
      .eq('user_id', user.id)

    const idioma = profile?.idioma ?? 'es'
    const nombre = profile?.nombre ?? 'emprendedor'
    const habilidades = profile?.habilidades ?? []
    const metaIngresos = profile?.meta_ingresos ?? null
    const startupInfo = startups?.map((s) => `${s.nombre} (${s.tipo})`).join(', ') ?? ''
    const cursosYa = cursosExistentes?.map((c) => c.nombre).join(', ') ?? ''

    const prompt = idioma === 'es'
      ? `Sugiere 3 cursos o recursos de aprendizaje para ${nombre}, emprendedor con estos datos:
- Startups: ${startupInfo || 'no especificado'}
- Habilidades actuales: ${habilidades.length > 0 ? habilidades.join(', ') : 'no especificadas'}
- Meta de ingresos: ${metaIngresos ? `$${metaIngresos}/mes` : 'no especificada'}
${cursosYa ? `- Cursos ya registrados (no repetir): ${cursosYa}` : ''}

Para cada sugerencia responde en este formato JSON exacto (sin texto extra):
[
  {
    "nombre": "nombre del curso o recurso",
    "plataforma": "nombre de la plataforma (YouTube, Udemy, Coursera, libro, etc.)",
    "razon": "por qué este recurso es útil para su situación específica (1 oración)",
    "duracion_estimada": "estimado en horas o semanas",
    "gratis": true o false
  }
]`
      : `Suggest 3 courses or learning resources for ${nombre}, an entrepreneur with these details:
- Startups: ${startupInfo || 'not specified'}
- Current skills: ${habilidades.length > 0 ? habilidades.join(', ') : 'not specified'}
- Income goal: ${metaIngresos ? `$${metaIngresos}/month` : 'not specified'}
${cursosYa ? `- Already registered courses (don't repeat): ${cursosYa}` : ''}

For each suggestion respond in this exact JSON format (no extra text):
[
  {
    "nombre": "course or resource name",
    "plataforma": "platform name (YouTube, Udemy, Coursera, book, etc.)",
    "razon": "why this resource is useful for their specific situation (1 sentence)",
    "duracion_estimada": "estimated hours or weeks",
    "gratis": true or false
  }
]`

    const geminiRes = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-lite:generateContent?key=${Deno.env.get('GEMINI_API_KEY')}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ role: 'user', parts: [{ text: prompt }] }],
          generationConfig: { maxOutputTokens: 600, responseMimeType: 'application/json' },
        }),
      }
    )

    if (!geminiRes.ok) {
      return new Response(JSON.stringify({ error: 'Error al generar sugerencias' }), {
        status: 502,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const data = await geminiRes.json()
    const raw = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() ?? '[]'

    let sugerencias = []
    try {
      sugerencias = JSON.parse(raw)
    } catch {
      return new Response(JSON.stringify({ error: 'Respuesta inesperada del modelo' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    return new Response(JSON.stringify({ ok: true, sugerencias }), {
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
