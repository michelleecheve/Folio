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
  sublabel,
  options,
  value,
  onSelect,
}: {
  label: string
  sublabel?: string
  options: { value: string; label: string }[]
  value: string | boolean | null
  onSelect: (v: string) => void
}) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
      <span style={{ fontFamily: 'var(--font-body)', fontSize: '13px', fontWeight: 500, color: 'var(--color-text)' }}>
        {label}
      </span>
      {sublabel && (
        <span style={{ fontFamily: 'var(--font-body)', fontSize: '12px', color: 'var(--color-text-muted)' }}>
          {sublabel}
        </span>
      )}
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

export default function MetaStep({ data, onChange, onNext, onBack }: Props) {
  const { t } = useTranslation()

  const canProceed =
    data.cuantoGanar !== '' &&
    data.paraCuando !== '' &&
    data.reemplazaTrabajo !== null &&
    data.sinIngresosIniciales !== null

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <div style={{ padding: '16px 24px', borderBottom: '1px solid var(--color-border)', display: 'flex', alignItems: 'center', gap: '16px' }}>
        <button onClick={onBack} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0, display: 'flex', color: 'var(--color-text-muted)' }}>
          <ArrowLeft size={20} />
        </button>
        <div>
          <p style={{ fontFamily: 'var(--font-body)', fontSize: '11px', color: 'var(--color-text-muted)', margin: 0, fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Paso 3 de 5
          </p>
          <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: '18px', fontWeight: 700, color: 'var(--color-text)', margin: 0 }}>
            {t('onboarding.meta.title')}
          </h2>
        </div>
      </div>

      {/* Formulario */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px', maxWidth: '520px', width: '100%', alignSelf: 'center' }}>
        <OptionGroup
          label={t('onboarding.meta.cuantoGanar')}
          sublabel="El Maestro recalibrará tu meta según tus datos reales."
          value={data.cuantoGanar}
          onSelect={(v) => onChange({ cuantoGanar: v })}
          options={[
            { value: '$200-500', label: '$200–500' },
            { value: '$500-1000', label: '$500–1,000' },
            { value: '$1000-2500', label: '$1,000–2,500' },
            { value: '$2500-5000', label: '$2,500–5,000' },
            { value: '$5000+', label: '$5,000+' },
          ]}
        />

        <OptionGroup
          label={t('onboarding.meta.paraCuando')}
          value={data.paraCuando}
          onSelect={(v) => onChange({ paraCuando: v })}
          options={[
            { value: '3meses', label: '3 meses' },
            { value: '6meses', label: '6 meses' },
            { value: '1año', label: '1 año' },
            { value: '1año+', label: 'Más de 1 año' },
          ]}
        />

        <OptionGroup
          label={t('onboarding.meta.reemplazaTrabajo')}
          value={data.reemplazaTrabajo === null ? '' : String(data.reemplazaTrabajo)}
          onSelect={(v) => onChange({ reemplazaTrabajo: v === 'true' })}
          options={[
            { value: 'true', label: 'Sí, quiero reemplazarlo' },
            { value: 'false', label: 'No, es ingreso extra' },
          ]}
        />

        <OptionGroup
          label={t('onboarding.meta.sinIngresosIniciales')}
          sublabel="Los primeros meses suelen ser de construcción, no de ventas."
          value={data.sinIngresosIniciales === null ? '' : String(data.sinIngresosIniciales)}
          onSelect={(v) => onChange({ sinIngresosIniciales: v === 'true' })}
          options={[
            { value: 'true', label: 'Sí, lo entiendo' },
            { value: 'false', label: 'Necesito ingresos rápido' },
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
