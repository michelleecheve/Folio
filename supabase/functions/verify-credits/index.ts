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
    // Autenticar al usuario con su JWT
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

    // Verificar JWT y obtener user_id
    const { data: { user }, error: authError } = await supabase.auth.getUser(
      authHeader.replace('Bearer ', '')
    )
    if (authError || !user) {
      return new Response(JSON.stringify({ error: 'Token inválido' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    // Obtener perfil con créditos actuales
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('creditos_ia_usados, creditos_ia_limite, plan')
      .eq('id', user.id)
      .single()

    if (profileError || !profile) {
      return new Response(JSON.stringify({ error: 'Perfil no encontrado' }), {
        status: 404,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const usados = profile.creditos_ia_usados ?? 0
    const limite = profile.creditos_ia_limite ?? 20
    const disponibles = limite - usados

    // Sin créditos disponibles
    if (disponibles <= 0) {
      return new Response(
        JSON.stringify({
          ok: false,
          error: 'sin_creditos',
          usados,
          limite,
          disponibles: 0,
        }),
        {
          status: 429,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      )
    }

    // Descontar 1 crédito
    const { error: updateError } = await supabase
      .from('profiles')
      .update({ creditos_ia_usados: usados + 1 })
      .eq('id', user.id)

    if (updateError) {
      return new Response(JSON.stringify({ error: 'Error al actualizar créditos' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const nuevoDisponibles = disponibles - 1
    const avisoPocos = nuevoDisponibles <= Math.floor(limite * 0.2)

    return new Response(
      JSON.stringify({
        ok: true,
        usados: usados + 1,
        limite,
        disponibles: nuevoDisponibles,
        aviso_pocos: avisoPocos, // true cuando queda ≤ 20% de créditos
      }),
      {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    )
  } catch (err) {
    return new Response(JSON.stringify({ error: 'Error interno' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }
})
