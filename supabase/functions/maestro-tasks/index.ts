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

    // Esta es llamada automática del sistema — NO consume créditos del usuario

    // Obtener datos del startup
    const { data: startup } = await supabase
      .from('startups')
      .select('nombre, tipo, descripcion, moneda')
      .eq('id', startup_id)
      .eq('user_id', user.id)
      .single()

    if (!startup) {
      return new Response(JSON.stringify({ error: 'Startup no encontrado' }), {
        status: 404,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    // Obtener perfil
    const { data: profile } = await supabase
      .from('profiles')
      .select('nombre, idioma, horas_disponibles_dia')
      .eq('id', user.id)
      .single()

    // Obtener goals activos
    const { data: goals } = await supabase
      .from('goals')
      .select('titulo, descripcion, fecha_limite, progreso')
      .eq('startup_id', startup_id)
      .eq('completado', false)
      .order('fecha_limite', { ascending: true })
      .limit(3)

    // Obtener tareas pendientes de ayer (no completadas)
    const ayer = new Date()
    ayer.setDate(ayer.getDate() - 1)
    const ayerStr = ayer.toISOString().split('T')[0]

    const { data: tareasPendientes } = await supabase
      .from('tasks')
      .select('titulo, tipo')
      .eq('startup_id', startup_id)
      .eq('completada', false)
      .eq('fecha', ayerStr)
      .limit(3)

    const idioma = profile?.idioma ?? 'es'
    const nombre = profile?.nombre ?? 'emprendedor'
    const horas = profile?.horas_disponibles_dia ?? 2
    const goalsInfo = goals?.map((g) => `"${g.titulo}" (${g.progreso ?? 0}% completado, vence ${g.fecha_limite})`).join('\n') ?? 'sin goals definidos'
    const pendientesInfo = tareasPendientes?.map((t) => `"${t.titulo}" (${t.tipo})`).join(', ') ?? 'ninguna'

    const hoy = new Date().toISOString().split('T')[0]

    const prompt = idioma === 'es'
      ? `Genera 3 a 5 tareas para hoy (${hoy}) para ${nombre} y su startup "${startup.nombre}" (${startup.tipo}).

Contexto:
- Horas disponibles hoy: ${horas}h
- Goals en progreso:\n${goalsInfo}
- Tareas de ayer sin completar: ${pendientesInfo}

Reglas:
- Cada tarea debe ser accionable en las horas disponibles
- Priorizar goals en riesgo de no cumplirse
- Si hay tareas pendientes de ayer, incluir al menos una
- Mezclar tipos: Comercial, Construcción, Contenido, Administración, Aprendizaje

Responde SOLO con este JSON exacto (sin texto extra):
[
  {
    "titulo": "título corto y accionable",
    "descripcion": "qué hacer exactamente (1-2 oraciones)",
    "tipo": "comercial | construccion | contenido | administracion | aprendizaje",
    "dificultad": "facil | media | dificil",
    "tiempo_estimado_min": número en minutos,
    "goal_relacionado": "título del goal relacionado o null"
  }
]`
      : `Generate 3 to 5 tasks for today (${hoy}) for ${nombre} and their startup "${startup.nombre}" (${startup.tipo}).

Context:
- Available hours today: ${horas}h
- Goals in progress:\n${goalsInfo}
- Yesterday's incomplete tasks: ${pendientesInfo}

Rules:
- Each task must be actionable within available hours
- Prioritize goals at risk of not being met
- If there are pending tasks from yesterday, include at least one
- Mix types: Commercial, Building, Content, Administration, Learning

Respond with ONLY this exact JSON (no extra text):
[
  {
    "titulo": "short actionable title",
    "descripcion": "what to do exactly (1-2 sentences)",
    "tipo": "comercial | construccion | contenido | administracion | aprendizaje",
    "dificultad": "facil | media | dificil",
    "tiempo_estimado_min": number in minutes,
    "goal_relacionado": "related goal title or null"
  }
]`

    const geminiRes = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-lite:generateContent?key=${Deno.env.get('GEMINI_API_KEY')}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ role: 'user', parts: [{ text: prompt }] }],
          generationConfig: { maxOutputTokens: 800, responseMimeType: 'application/json' },
        }),
      }
    )

    if (!geminiRes.ok) {
      return new Response(JSON.stringify({ error: 'Error al generar tareas' }), {
        status: 502,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const data = await geminiRes.json()
    const raw = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() ?? '[]'

    let tareasGeneradas = []
    try {
      tareasGeneradas = JSON.parse(raw)
    } catch {
      return new Response(JSON.stringify({ error: 'Respuesta inesperada del modelo' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    // Insertar tareas en la base de datos
    const tareasParaInsertar = tareasGeneradas.map((t: any) => ({
      startup_id,
      user_id: user.id,
      titulo: t.titulo,
      descripcion: t.descripcion,
      tipo: t.tipo,
      dificultad: t.dificultad,
      tiempo_estimado_min: t.tiempo_estimado_min,
      fecha: hoy,
      completada: false,
      generada_por_ia: true,
    }))

    const { data: tareasInsertadas, error: insertError } = await supabase
      .from('tasks')
      .insert(tareasParaInsertar)
      .select()

    if (insertError) {
      // Devolver las tareas aunque no se hayan guardado
      return new Response(JSON.stringify({ ok: true, tareas: tareasGeneradas, guardadas: false }), {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    return new Response(JSON.stringify({ ok: true, tareas: tareasInsertadas, guardadas: true }), {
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
