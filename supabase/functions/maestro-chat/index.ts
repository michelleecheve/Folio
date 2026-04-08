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

    const body = await req.json()
    const { mensaje, startup_id, es_onboarding = false } = body

    if (!mensaje || typeof mensaje !== 'string' || mensaje.trim().length === 0) {
      return new Response(JSON.stringify({ error: 'El mensaje es requerido' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    // Verificar y descontar créditos (solo si NO es llamada automática del sistema)
    if (!es_onboarding) {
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
    }

    // Obtener perfil del usuario para contexto del Maestro
    const { data: profile } = await supabase
      .from('profiles')
      .select('nombre, idioma, plan, onboarding_completado')
      .eq('id', user.id)
      .single()

    // Obtener startup activo si se especificó
    let startupContext = ''
    if (startup_id) {
      const { data: startup } = await supabase
        .from('startups')
        .select('nombre, tipo, moneda, descripcion')
        .eq('id', startup_id)
        .eq('user_id', user.id)
        .single()

      if (startup) {
        startupContext = `\nStartup activo: "${startup.nombre}" (${startup.tipo}, moneda: ${startup.moneda})${startup.descripcion ? ` — ${startup.descripcion}` : ''}`
      }
    }

    // Obtener historial de conversación (últimos 10 mensajes)
    let historial: { role: string; content: string }[] = []
    if (startup_id) {
      const { data: conversacion } = await supabase
        .from('maestro_conversaciones')
        .select('id')
        .eq('user_id', user.id)
        .eq('startup_id', startup_id)
        .single()

      if (conversacion) {
        const { data: mensajes } = await supabase
          .from('maestro_mensajes')
          .select('rol, contenido')
          .eq('conversacion_id', conversacion.id)
          .order('created_at', { ascending: true })
          .limit(10)

        if (mensajes) {
          historial = mensajes.map((m) => ({ role: m.rol, content: m.contenido }))
        }
      }
    }

    const idioma = profile?.idioma ?? 'es'
    const nombreUsuario = profile?.nombre ?? 'emprendedor'

    const systemPrompt = `Eres El Maestro, mentor de negocios de Fólio. Tu rol es guiar a ${nombreUsuario} de $0 a $5,000/mes en ingresos.

Reglas de comportamiento:
- Responde SIEMPRE en ${idioma === 'es' ? 'español' : 'inglés'}
- Nunca des consejos genéricos — usa los datos reales del usuario
- Sé directo, práctico y motivador sin ser condescendiente
- Cuando el usuario comparte un problema, da un paso concreto, no una lista de 10 cosas
- Si no tienes datos suficientes para dar un consejo específico, pregunta lo que necesitas saber
- Nunca inventes métricas ni proyecciones sin datos reales${startupContext}`

    // Llamar a Anthropic
    // Convertir historial de Supabase (rol: 'assistant') al formato Gemini (role: 'model')
    const historialGemini = historial.map((m) => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: m.content }],
    }))

    const geminiRes = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-lite:generateContent?key=${Deno.env.get('GEMINI_API_KEY')}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          system_instruction: { parts: [{ text: systemPrompt }] },
          contents: [
            ...historialGemini,
            { role: 'user', parts: [{ text: mensaje.trim() }] },
          ],
          generationConfig: { maxOutputTokens: 1024 },
        }),
      }
    )

    if (!geminiRes.ok) {
      const err = await geminiRes.text()
      console.error('Gemini error:', err)
      return new Response(JSON.stringify({ error: 'Error al contactar al Maestro' }), {
        status: 502,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const geminiData = await geminiRes.json()
    const respuesta = geminiData.candidates?.[0]?.content?.parts?.[0]?.text ?? ''

    // Guardar mensaje y respuesta en historial
    if (startup_id) {
      // Obtener o crear conversación
      let conversacionId: string | null = null
      const { data: convExistente } = await supabase
        .from('maestro_conversaciones')
        .select('id')
        .eq('user_id', user.id)
        .eq('startup_id', startup_id)
        .single()

      if (convExistente) {
        conversacionId = convExistente.id
      } else {
        const { data: nuevaConv } = await supabase
          .from('maestro_conversaciones')
          .insert({ user_id: user.id, startup_id })
          .select('id')
          .single()
        conversacionId = nuevaConv?.id ?? null
      }

      if (conversacionId) {
        await supabase.from('maestro_mensajes').insert([
          { conversacion_id: conversacionId, rol: 'user', contenido: mensaje.trim() },
          { conversacion_id: conversacionId, rol: 'assistant', contenido: respuesta },
        ])
      }
    }

    return new Response(JSON.stringify({ ok: true, respuesta }), {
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
