import { useState } from 'react'
import { supabase } from '../../lib/supabase'
import { useAuthStore } from '../../store/useAuthStore'
import WelcomeStep from './WelcomeStep'
import SituacionStep from './SituacionStep'
import RutinaStep from './RutinaStep'
import MetaStep from './MetaStep'
import HabilidadesStep from './HabilidadesStep'
import TipoNegocioStep from './TipoNegocioStep'
import ResultadoStep from './ResultadoStep'

export interface OnboardingData {
  // Paso 2
  nombre: string
  edad: string
  pais: string
  situacionActual: string
  dineroDisponible: string
  presionFinanciera: boolean | null
  // Paso 3
  horaDespierta: string
  horarioLibre: string
  horasDia: string
  trabajaFinesDeSemana: boolean | null
  // Paso 4
  cuantoGanar: string
  paraCuando: string
  reemplazaTrabajo: boolean | null
  sinIngresosIniciales: boolean | null
  // Paso 5
  queSabes: string
  equipoHerramientas: string
  redesContactos: boolean | null
  intentosPrevios: boolean | null
  // Paso 6
  tipoNegocio: 'digital' | 'fisico' | ''
  tipoOferta: string
  trabajaConEquipo: boolean | null
  tieneIdea: boolean | null
  descripcionIdea: string
}

const initialData: OnboardingData = {
  nombre: '', edad: '', pais: '', situacionActual: '', dineroDisponible: '',
  presionFinanciera: null, horaDespierta: '', horarioLibre: '', horasDia: '',
  trabajaFinesDeSemana: null, cuantoGanar: '', paraCuando: '',
  reemplazaTrabajo: null, sinIngresosIniciales: null, queSabes: '',
  equipoHerramientas: '', redesContactos: null, intentosPrevios: null,
  tipoNegocio: '', tipoOferta: '', trabajaConEquipo: null,
  tieneIdea: null, descripcionIdea: '',
}

export default function OnboardingPage() {
  const [step, setStep] = useState(1)
  const [data, setData] = useState<OnboardingData>(initialData)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [plan, setPlan] = useState<Record<string, unknown> | null>(null)
  const fetchProfile = useAuthStore((s) => s.fetchProfile)
  const user = useAuthStore((s) => s.user)

  const update = (partial: Partial<OnboardingData>) =>
    setData((prev) => ({ ...prev, ...partial }))

  const goNext = () => setStep((s) => s + 1)
  const goBack = () => setStep((s) => s - 1)

  const callEdgeFunction = async () => {
    setLoading(true)
    setError(null)
    try {
      const { data: { session } } = await supabase.auth.getSession()
      if (!session) throw new Error('Sin sesión activa')

      const res = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/onboarding-complete`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${session.access_token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            datos: {
              nombre: data.nombre,
              edad: parseInt(data.edad) || 25,
              pais: data.pais,
              situacionActual: data.situacionActual,
              dineroDisponible: data.dineroDisponible,
              presionFinanciera: data.presionFinanciera ?? false,
              horaDespierta: data.horaDespierta,
              horarioLibre: data.horarioLibre,
              horasDia: parseInt(data.horasDia) || 2,
              trabajaFinesDeSemana: data.trabajaFinesDeSemana ?? true,
              cuantoGanar: data.cuantoGanar,
              paraCuando: data.paraCuando,
              reemplazaTrabajo: data.reemplazaTrabajo ?? false,
              sinIngresosIniciales: data.sinIngresosIniciales ?? true,
              queSabes: data.queSabes,
              equipoHerramientas: data.equipoHerramientas,
              redesContactos: data.redesContactos ?? false,
              intentosPrevios: data.intentosPrevios ?? false,
              tipoNegocio: data.tipoNegocio || 'digital',
              tipoOferta: data.tipoOferta,
              trabajaConEquipo: data.trabajaConEquipo ?? false,
              tieneIdea: data.tieneIdea ?? false,
              descripcionIdea: data.descripcionIdea,
            },
          }),
        }
      )

      const json = await res.json()
      if (!res.ok || !json.ok) throw new Error(json.error || 'Error al generar el plan')

      setPlan(json.plan)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error inesperado')
    } finally {
      setLoading(false)
    }
  }

  const handleGoToResultado = () => {
    setStep(7)
    callEdgeFunction()
  }

  // El redirect a /dashboard ocurre automáticamente cuando onboarding_completado = true
  const handleComenzar = async () => {
    if (user) await fetchProfile(user.id)
  }

  return (
    <div style={{ minHeight: '100dvh', backgroundColor: 'var(--color-bg)', display: 'flex', flexDirection: 'column' }}>
      {/* Barra de progreso — pasos 2 a 6 */}
      {step > 1 && step < 7 && (
        <div style={{ height: '3px', backgroundColor: 'var(--color-bg-secondary)', flexShrink: 0 }}>
          <div style={{
            height: '100%',
            width: `${((step - 1) / 5) * 100}%`,
            backgroundColor: 'var(--color-accent)',
            transition: 'width 0.3s ease',
          }} />
        </div>
      )}

      {step === 1 && <WelcomeStep onNext={goNext} />}
      {step === 2 && <SituacionStep data={data} onChange={update} onNext={goNext} onBack={goBack} />}
      {step === 3 && <RutinaStep data={data} onChange={update} onNext={goNext} onBack={goBack} />}
      {step === 4 && <MetaStep data={data} onChange={update} onNext={goNext} onBack={goBack} />}
      {step === 5 && <HabilidadesStep data={data} onChange={update} onNext={goNext} onBack={goBack} />}
      {step === 6 && <TipoNegocioStep data={data} onChange={update} onNext={handleGoToResultado} onBack={goBack} />}
      {step === 7 && <ResultadoStep loading={loading} error={error} plan={plan} onRetry={callEdgeFunction} onComenzar={handleComenzar} />}
    </div>
  )
}
