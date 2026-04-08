import { useTranslation } from 'react-i18next'
import { ArrowLeft } from '@phosphor-icons/react'
import type { OnboardingData } from './OnboardingPage'
import Button from '../../components/ui/Button'

interface Props {
  data: OnboardingData
  onChange: (partial: Partial<OnboardingData>) => void
  onNext: () => void
  onBack: () => void
}

function OptionGroup({
  label,
  options,
  value,
  onSelect,
}: {
  label: string
  options: { value: string; label: string }[]
  value: string | boolean | null
  onSelect: (v: string) => void
}) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
      <span style={{ fontFamily: 'var(--font-body)', fontSize: '13px', fontWeight: 500, color: 'var(--color-text)' }}>
        {label}
      </span>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
        {options.map((opt) => {
          const selected = String(value) === opt.value
          return (
            <button
              key={opt.value}
              onClick={() => onSelect(opt.value)}
              style={{
                padding: '8px 14px',
                border: selected ? '1px solid var(--color-text)' : '1px solid var(--color-border)',
                backgroundColor: selected ? 'var(--color-text)' : 'var(--color-bg)',
                color: selected ? '#fff' : 'var(--color-text)',
                fontFamily: 'var(--font-body)',
                fontSize: '13px',
                cursor: 'pointer',
                transition: 'all 0.1s',
                flexShrink: 0,
              }}
            >
              {opt.label}
            </button>
          )
        })}
      </div>
    </div>
  )
}

export default function RutinaStep({ data, onChange, onNext, onBack }: Props) {
  const { t } = useTranslation()

  const canProceed =
    data.horaDespierta !== '' &&
    data.horarioLibre !== '' &&
    data.horasDia !== '' &&
    data.trabajaFinesDeSemana !== null

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <div style={{ padding: '16px 24px', borderBottom: '1px solid var(--color-border)', display: 'flex', alignItems: 'center', gap: '16px' }}>
        <button onClick={onBack} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0, display: 'flex', color: 'var(--color-text-muted)' }}>
          <ArrowLeft size={20} />
        </button>
        <div>
          <p style={{ fontFamily: 'var(--font-body)', fontSize: '11px', color: 'var(--color-text-muted)', margin: 0, fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Paso 2 de 5
          </p>
          <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: '18px', fontWeight: 700, color: 'var(--color-text)', margin: 0 }}>
            {t('onboarding.rutina.title')}
          </h2>
        </div>
      </div>

      {/* Formulario */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px', maxWidth: '520px', width: '100%', alignSelf: 'center' }}>
        <OptionGroup
          label={t('onboarding.rutina.horaDespierta')}
          value={data.horaDespierta}
          onSelect={(v) => onChange({ horaDespierta: v })}
          options={[
            { value: '5am', label: '5am' },
            { value: '6am', label: '6am' },
            { value: '7am', label: '7am' },
            { value: '8am', label: '8am' },
            { value: '9am', label: '9am' },
            { value: '10am+', label: '10am+' },
          ]}
        />

        <OptionGroup
          label={t('onboarding.rutina.horarioLibre')}
          value={data.horarioLibre}
          onSelect={(v) => onChange({ horarioLibre: v })}
          options={[
            { value: 'manana', label: 'Mañanas' },
            { value: 'tarde', label: 'Tardes' },
            { value: 'noche', label: 'Noches' },
            { value: 'variable', label: 'Variable' },
          ]}
        />

        <OptionGroup
          label={t('onboarding.rutina.horasDia')}
          value={data.horasDia}
          onSelect={(v) => onChange({ horasDia: v })}
          options={[
            { value: '1', label: '1h' },
            { value: '2', label: '2h' },
            { value: '3', label: '3h' },
            { value: '4', label: '4h' },
            { value: '5', label: '5h' },
            { value: '6', label: '6h+' },
          ]}
        />

        <OptionGroup
          label={t('onboarding.rutina.finesDesemana')}
          value={data.trabajaFinesDeSemana === null ? '' : String(data.trabajaFinesDeSemana)}
          onSelect={(v) => onChange({ trabajaFinesDeSemana: v === 'true' })}
          options={[
            { value: 'true', label: 'Sí, puedo' },
            { value: 'false', label: 'No disponible' },
          ]}
        />
      </div>

      {/* Footer */}
      <div style={{ padding: '16px 24px', borderTop: '1px solid var(--color-border)', maxWidth: '520px', width: '100%', alignSelf: 'center' }}>
        <Button variant="primary" size="lg" fullWidth onClick={onNext} disabled={!canProceed}>
          Continuar
        </Button>
      </div>
    </div>
  )
}
