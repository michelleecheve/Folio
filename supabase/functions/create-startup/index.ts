import { serve } from 'https://deno.land/std@0.177.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

const LIMITES_PLAN = {
  free: 1,
  pro: 3,
  ceo: Infinity,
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

    // Leer body
    const body = await req.json()
    const { nombre, descripcion, tipo, moneda, emoji } = body

    // Validar campos requeridos
    if (!nombre || typeof nombre !== 'string' || nombre.trim().length < 2) {
      return new Response(JSON.stringify({ error: 'El nombre es requerido (mínimo 2 caracteres)' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }
    if (!tipo || !['digital', 'fisico', 'servicio', 'mixto'].includes(tipo)) {
      return new Response(JSON.stringify({ error: 'Tipo inválido. Usa: digital, fisico, servicio, mixto' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }
    if (!moneda || typeof moneda !== 'string' || moneda.length !== 3) {
      return new Response(JSON.stringify({ error: 'Moneda inválida. Usa código ISO de 3 letras (USD, GTQ, MXN...)' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    // Obtener plan del usuario
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('plan')
      .eq('id', user.id)
      .single()

    if (profileError || !profile) {
      return new Response(JSON.stringify({ error: 'Perfil no encontrado' }), {
        status: 404,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const plan = profile.plan ?? 'free'
    const limite = LIMITES_PLAN[plan as keyof typeof LIMITES_PLAN] ?? 1

    // Contar startups activos del usuario
    const { count, error: countError } = await supabase
      .from('startups')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', user.id)
      .eq('activo', true)

    if (countError) {
      return new Response(JSON.stringify({ error: 'Error al verificar límite' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    if ((count ?? 0) >= limite) {
      return new Response(
        JSON.stringify({
          error: 'limite_alcanzado',
          plan,
          limite,
          actuales: count,
        }),
        {
          status: 403,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      )
    }

    // Crear el startup
    const { data: startup, error: insertError } = await supabase
      .from('startups')
      .insert({
        user_id: user.id,
        nombre: nombre.trim(),
        descripcion: descripcion?.trim() ?? null,
        tipo,
        moneda: moneda.toUpperCase(),
        emoji: emoji ?? null,
        activo: true,
      })
      .select()
      .single()

    if (insertError) {
      return new Response(JSON.stringify({ error: 'Error al crear startup' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    return new Response(JSON.stringify({ ok: true, startup }), {
      status: 201,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  } catch (err) {
    return new Response(JSON.stringify({ error: 'Error interno' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }
})
