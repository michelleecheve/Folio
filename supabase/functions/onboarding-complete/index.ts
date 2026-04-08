import { serve } from 'https://deno.land/std@0.177.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

interface OnboardingFormData {
  // Paso 2
  nombre: string
  edad: number
  pais: string
  situacionActual: string
  dineroDisponible: string
  presionFinanciera: boolean
  // Paso 3
  horaDespierta: string
  horarioLibre: string
  horasDia: number
  trabajaFinesDeSemana: boolean
  // Paso 4
  cuantoGanar: string
  paraCuando: string
  reemplazaTrabajo: boolean
  sinIngresosIniciales: boolean
  // Paso 5
  queSabes: string
  equipoHerramientas: string
  redesContactos: boolean
  intentosPrevios: boolean
  // Paso 6
  tipoNegocio: 'digital' | 'fisico'
  tipoOferta: string
  trabajaConEquipo: boolean
  tieneIdea: boolean
  descripcionIdea: string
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

    const { data: { user }, error: authError } = await supabase.auth.getUser(
      authHeader.replace('Bearer ', '')
    )
    if (authError || !user) {
      return new Response(JSON.stringify({ error: 'Token inválido' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const { data: profile } = await supabase
      .from('profiles')
      .select('idioma, moneda, timezone')
      .eq('id', user.id)
      .single()

    const idioma = profile?.idioma ?? 'es'
    const moneda = profile?.moneda ?? 'USD'

    const body = await req.json()
    const datos: OnboardingFormData = body.datos

    if (!datos || !datos.nombre) {
      return new Response(JSON.stringify({ error: 'Datos incompletos' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    // Tabla de recalibración
    const tablaRecalibracion = `
1h/día + $0 → $200-500/mes en 90 días
2h/día + $0 → $500-1,000/mes en 90 días
2h/día + $500+ → $1,000-2,500/mes en 90 días
4h/día + $0 → $1,000-2,000/mes en 90 días
4h/día + $1,000+ → $2,500-5,000/mes en 90 días
6h+/día + cualquiera → $5,000+/mes posible`

    const prompt = `Eres El Maestro, mentor de negocios de Fólio. Analiza estos datos de un nuevo usuario y genera su plan personalizado.
Responde SIEMPRE en ${idioma === 'es' ? 'español' : 'inglés'}.
Moneda del usuario: ${moneda}

DATOS DEL USUARIO:
- Nombre: ${datos.nombre}
- Edad: ${datos.edad} años
- País: ${datos.pais}
- Situación actual: ${datos.situacionActual}
- Dinero disponible para invertir: ${datos.dineroDisponible}
- Presión financiera: ${datos.presionFinanciera ? 'Sí' : 'No'}
- Se despierta a las: ${datos.horaDespierta}
- Horario libre: ${datos.horarioLibre}
- Horas disponibles al día: ${datos.horasDia}h
- Trabaja fines de semana: ${datos.trabajaFinesDeSemana ? 'Sí' : 'No'}
- Meta de ingresos: ${datos.cuantoGanar}/mes
- Plazo para lograrlo: ${datos.paraCuando}
- ¿Reemplaza trabajo actual?: ${datos.reemplazaTrabajo ? 'Sí' : 'No'}
- Acepta no ganar los primeros 30-60 días: ${datos.sinIngresosIniciales ? 'Sí' : 'No'}
- Habilidades: ${datos.queSabes}
- Equipo y herramientas: ${datos.equipoHerramientas}
- Tiene red de contactos: ${datos.redesContactos ? 'Sí' : 'No'}
- Ha intentado emprender antes: ${datos.intentosPrevios ? 'Sí' : 'No'}
- Tipo de negocio preferido: ${datos.tipoNegocio}
- Productos o servicios: ${datos.tipoOferta}
- Trabaja solo o en equipo: ${datos.trabajaConEquipo ? 'Con equipo' : 'Solo'}
- Tiene idea de negocio: ${datos.tieneIdea ? 'Sí' : 'No'}${datos.descripcionIdea ? ` — "${datos.descripcionIdea}"` : ''}

TABLA DE RECALIBRACIÓN (úsala para calcular la meta realista):
${tablaRecalibracion}

Genera un plan personalizado. Devuelve ÚNICAMENTE un objeto JSON válido con esta estructura exacta (sin markdown, sin explicaciones fuera del JSON):
{
  "perfil_emprendedor": "2-3 oraciones describiendo el perfil, fortalezas y punto de partida",
  "meta_recalibrada": {
    "monto": 1000,
    "moneda": "${moneda}",
    "plazo_dias": 90,
    "descripcion": "Meta realista basada en sus datos reales"
  },
  "startup_recomendado": {
    "nombre": "Nombre corto y memorable del startup",
    "emoji": "un emoji que represente el negocio",
    "tipo": "${datos.tipoNegocio}",
    "descripcion": "1 oración sobre qué hace este startup",
    "por_que": "Por qué es el más adecuado para este usuario específico"
  },
  "roadmap_90_dias": [
    { "semanas": "1-2", "enfoque": "Qué hacer estas semanas", "hito": "Resultado concreto a lograr" },
    { "semanas": "3-4", "enfoque": "Qué hacer estas semanas", "hito": "Resultado concreto a lograr" },
    { "semanas": "5-8", "enfoque": "Qué hacer estas semanas", "hito": "Resultado concreto a lograr" },
    { "semanas": "9-12", "enfoque": "Qué hacer estas semanas", "hito": "Resultado concreto a lograr" }
  ],
  "primeras_tareas": [
    { "descripcion": "Tarea accionable 1 (específica, sin ambigüedad)", "tipo": "comercial|construccion|contenido|administracion", "tiempo_min": 30 },
    { "descripcion": "Tarea accionable 2 (específica, sin ambigüedad)", "tipo": "comercial|construccion|contenido|administracion", "tiempo_min": 45 },
    { "descripcion": "Tarea accionable 3 (específica, sin ambigüedad)", "tipo": "comercial|construccion|contenido|administracion", "tiempo_min": 20 }
  ],
  "mensaje_maestro": "Mensaje personal de El Maestro para este usuario, directo y motivador (2-3 oraciones)"
}`

    const geminiRes = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-lite:generateContent?key=${Deno.env.get('GEMINI_API_KEY')}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ role: 'user', parts: [{ text: prompt }] }],
          generationConfig: {
            maxOutputTokens: 2048,
            temperature: 0.7,
          },
        }),
      }
    )

    if (!geminiRes.ok) {
      console.error('Gemini error:', await geminiRes.text())
      return new Response(JSON.stringify({ error: 'Error al generar el plan' }), {
        status: 502,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const geminiData = await geminiRes.json()
    const rawText = geminiData.candidates?.[0]?.content?.parts?.[0]?.text ?? ''

    // Parsear JSON — Gemini a veces envuelve en ```json
    let plan: Record<string, unknown>
    try {
      const cleaned = rawText.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim()
      plan = JSON.parse(cleaned)
    } catch {
      console.error('JSON parse error, raw:', rawText)
      return new Response(JSON.stringify({ error: 'Error al procesar el plan' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const startupRecomendado = plan.startup_recomendado as Record<string, unknown>
    const metaRecalibrada = plan.meta_recalibrada as Record<string, unknown>
    const primerasTareas = plan.primeras_tareas as Array<Record<string, unknown>>

    // Actualizar perfil
    await supabase
      .from('profiles')
      .update({
        nombre: datos.nombre,
        edad: datos.edad,
        pais: datos.pais,
        horario_trabajo: `${datos.horaDespierta} — ${datos.horarioLibre}`,
        horas_dia: datos.horasDia,
        trabaja_fines_semana: datos.trabajaFinesDeSemana,
        onboarding_completado: true,
        ultima_actividad: new Date().toISOString(),
      })
      .eq('id', user.id)

    // Calcular fecha meta
    const plazo = (metaRecalibrada.plazo_dias as number) ?? 90
    const fechaMeta = new Date()
    fechaMeta.setDate(fechaMeta.getDate() + plazo)

    // Crear startup
    const { data: startup, error: startupError } = await supabase
      .from('startups')
      .insert({
        user_id: user.id,
        nombre: startupRecomendado.nombre as string,
        emoji: startupRecomendado.emoji as string ?? '🚀',
        tipo: startupRecomendado.tipo as string ?? datos.tipoNegocio,
        descripcion: startupRecomendado.descripcion as string,
        moneda,
        meta_ingresos: metaRecalibrada.monto as number ?? 0,
        meta_ingresos_usd: metaRecalibrada.monto as number ?? 0,
        fecha_meta: fechaMeta.toISOString().split('T')[0],
        fase: 'fundacion',
        activo: true,
      })
      .select('id')
      .single()

    if (startupError || !startup) {
      console.error('Error creando startup:', startupError)
      return new Response(JSON.stringify({ error: 'Error al crear el startup' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    // Insertar 3 tareas iniciales
    const hoy = new Date().toISOString().split('T')[0]
    if (Array.isArray(primerasTareas) && primerasTareas.length > 0) {
      await supabase.from('tasks').insert(
        primerasTareas.slice(0, 3).map((t) => ({
          startup_id: startup.id,
          user_id: user.id,
          descripcion: t.descripcion as string,
          tipo: t.tipo as string ?? 'construccion',
          tiempo_estimado_min: t.tiempo_min as number ?? 30,
          dificultad: 'media',
          completada: false,
          fecha_para: hoy,
          generada_por_ia: true,
        }))
      )
    }

    return new Response(
      JSON.stringify({
        ok: true,
        plan,
        startup_id: startup.id,
      }),
      {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    )
  } catch (err) {
    console.error('Error inesperado:', err)
    return new Response(JSON.stringify({ error: 'Error interno' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }
})
