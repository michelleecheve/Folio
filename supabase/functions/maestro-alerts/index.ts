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
    const { startup_id } = body

    if (!startup_id) {
      return new Response(JSON.stringify({ error: 'startup_id es requerido' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    // Llamada automática del sistema — NO consume créditos del usuario

    const hoy = new Date()
    const hace7dias = new Date(hoy)
    hace7dias.setDate(hoy.getDate() - 7)
    const hace5dias = new Date(hoy)
    hace5dias.setDate(hoy.getDate() - 5)
    const hace30dias = new Date(hoy)
    hace30dias.setDate(hoy.getDate() - 30)

    const alertas: { tipo: string; mensaje: string; urgencia: 'alta' | 'media' | 'baja' }[] = []

    // 1. Leads sin movimiento 7+ días
    const { data: leadsParados } = await supabase
      .from('leads')
      .select('nombre, etapa, updated_at')
      .eq('startup_id', startup_id)
      .neq('etapa', 'cliente')
      .lt('updated_at', hace7dias.toISOString())

    if (leadsParados && leadsParados.length > 0) {
      alertas.push({
        tipo: 'crm',
        mensaje: `${leadsParados.length} lead${leadsParados.length > 1 ? 's' : ''} sin movimiento hace más de 7 días: ${leadsParados.slice(0, 2).map((l) => l.nombre).join(', ')}${leadsParados.length > 2 ? '...' : ''}`,
        urgencia: 'alta',
      })
    }

    // 2. Propuestas sin respuesta 5+ días
    const { data: propuestasSinRespuesta } = await supabase
      .from('leads')
      .select('nombre, updated_at')
      .eq('startup_id', startup_id)
      .eq('etapa', 'propuesta_enviada')
      .lt('updated_at', hace5dias.toISOString())

    if (propuestasSinRespuesta && propuestasSinRespuesta.length > 0) {
      alertas.push({
        tipo: 'crm',
        mensaje: `${propuestasSinRespuesta.length} propuesta${propuestasSinRespuesta.length > 1 ? 's' : ''} sin respuesta hace más de 5 días`,
        urgencia: 'alta',
      })
    }

    // 3. Productos con stock bajo (stock <= stock_minimo)
    const { data: stockBajo } = await supabase
      .from('productos')
      .select('nombre, stock, stock_minimo')
      .eq('startup_id', startup_id)
      .eq('tipo', 'fisico')
      .not('stock_minimo', 'is', null)

    const productosStockBajo = (stockBajo ?? []).filter(
      (p) => p.stock !== null && p.stock_minimo !== null && p.stock <= p.stock_minimo
    )
    if (productosStockBajo.length > 0) {
      alertas.push({
        tipo: 'inventario',
        mensaje: `Stock bajo en: ${productosStockBajo.slice(0, 3).map((p) => p.nombre).join(', ')}`,
        urgencia: 'media',
      })
    }

    // 4. Goals próximos a vencer (dentro de 7 días) con menos del 50% de progreso
    const en7dias = new Date(hoy)
    en7dias.setDate(hoy.getDate() + 7)

    const { data: goalsPorVencer } = await supabase
      .from('goals')
      .select('titulo, fecha_limite, progreso')
      .eq('startup_id', startup_id)
      .eq('completado', false)
      .lt('fecha_limite', en7dias.toISOString().split('T')[0])
      .lt('progreso', 50)

    if (goalsPorVencer && goalsPorVencer.length > 0) {
      alertas.push({
        tipo: 'goals',
        mensaje: `Goal${goalsPorVencer.length > 1 ? 's' : ''} en riesgo: ${goalsPorVencer.map((g) => `"${g.titulo}" (${g.progreso ?? 0}%)`).join(', ')}`,
        urgencia: 'alta',
      })
    }

    // 5. Sin tareas completadas en 3+ días (posible abandono)
    const hace3dias = new Date(hoy)
    hace3dias.setDate(hoy.getDate() - 3)

    const { count: tareasRecientes } = await supabase
      .from('tasks')
      .select('id', { count: 'exact', head: true })
      .eq('startup_id', startup_id)
      .eq('completada', true)
      .gte('updated_at', hace3dias.toISOString())

    if ((tareasRecientes ?? 0) === 0) {
      alertas.push({
        tipo: 'actividad',
        mensaje: 'No has completado tareas en los últimos 3 días. ¿Todo bien?',
        urgencia: 'media',
      })
    }

    // Si hay alertas, pedir al Maestro que las priorice y agregue contexto
    if (alertas.length === 0) {
      return new Response(JSON.stringify({ ok: true, alertas: [] }), {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const { data: profile } = await supabase
      .from('profiles')
      .select('idioma')
      .eq('id', user.id)
      .single()

    const idioma = profile?.idioma ?? 'es'

    const prompt = idioma === 'es'
      ? `Tienes estas alertas de un emprendedor. Ordénalas por urgencia real y agrega un consejo breve (máximo 1 oración) para cada una.

Alertas detectadas:
${alertas.map((a, i) => `${i + 1}. [${a.tipo}] ${a.mensaje} (urgencia: ${a.urgencia})`).join('\n')}

Responde SOLO con este JSON (sin texto extra):
[
  {
    "tipo": "tipo original",
    "mensaje": "mensaje original",
    "urgencia": "alta | media | baja",
    "consejo": "qué hacer ahora mismo (1 oración directa)"
  }
]`
      : `You have these alerts for an entrepreneur. Sort them by real urgency and add a brief tip (max 1 sentence) for each.

Detected alerts:
${alertas.map((a, i) => `${i + 1}. [${a.tipo}] ${a.mensaje} (urgency: ${a.urgencia})`).join('\n')}

Respond with ONLY this JSON (no extra text):
[
  {
    "tipo": "original type",
    "mensaje": "original message",
    "urgencia": "alta | media | baja",
    "consejo": "what to do right now (1 direct sentence)"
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
      // Si falla Gemini, devolver alertas sin consejo de IA
      return new Response(JSON.stringify({ ok: true, alertas }), {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const data = await geminiRes.json()
    const raw = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() ?? '[]'

    let alertasConConsejo = alertas
    try {
      alertasConConsejo = JSON.parse(raw)
    } catch {
      // Si falla el parse, devolver alertas originales
    }

    return new Response(JSON.stringify({ ok: true, alertas: alertasConConsejo }), {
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
