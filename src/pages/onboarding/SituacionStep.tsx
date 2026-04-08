import { useTranslation } from 'react-i18next'
import { ArrowLeft } from '@phosphor-icons/react'
import type { OnboardingData } from './OnboardingPage'
import Input from '../../components/ui/Input'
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

export default function SituacionStep({ data, onChange, onNext, onBack }: Props) {
  const { t } = useTranslation()

  const canProceed =
    data.nombre.trim().length > 0 &&
    data.edad.trim().length > 0 &&
    data.pais.trim().length > 0 &&
    data.situacionActual !== '' &&
    data.dineroDisponible !== '' &&
    data.presionFinanciera !== null

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <div style={{ padding: '16px 24px', borderBottom: '1px solid var(--color-border)', display: 'flex', alignItems: 'center', gap: '16px' }}>
        <button onClick={onBack} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0, display: 'flex', color: 'var(--color-text-muted)' }}>
          <ArrowLeft size={20} />
        </button>
        <div>
          <p style={{ fontFamily: 'var(--font-body)', fontSize: '11px', color: 'var(--color-text-muted)', margin: 0, fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Paso 1 de 5
          </p>
          <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: '18px', fontWeight: 700, color: 'var(--color-text)', margin: 0 }}>
            {t('onboarding.situacion.title')}
          </h2>
        </div>
      </div>

      {/* Formulario */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px', maxWidth: '520px', width: '100%', alignSelf: 'center' }}>
        <Input
          label={t('onboarding.situacion.nombre')}
          value={data.nombre}
          onChange={(e) => onChange({ nombre: e.target.value })}
          placeholder="Tu nombre"
          autoFocus
        />

        <div style={{ display: 'flex', gap: '12px' }}>
          <div style={{ flex: '0 0 100px' }}>
            <Input
              label={t('onboarding.situacion.edad')}
              type="number"
              value={data.edad}
              onChange={(e) => onChange({ edad: e.target.value })}
              placeholder="25"
              min={14}
              max={80}
            />
          </div>
          <div style={{ flex: 1 }}>
            <Input
              label={t('onboarding.situacion.pais')}
              value={data.pais}
              onChange={(e) => onChange({ pais: e.target.value })}
              placeholder="México, Guatemala, Colombia..."
            />
          </div>
        </div>

        <OptionGroup
          label={t('onboarding.situacion.trabajoActual')}
          value={data.situacionActual}
          onSelect={(v) => onChange({ situacionActual: v })}
          options={[
            { value: 'trabajo_completo', label: 'Trabajo tiempo completo' },
            { value: 'trabajo_medio', label: 'Trabajo medio tiempo' },
            { value: 'estudia', label: 'Estudio' },
            { value: 'freelance', label: 'Freelancer' },
            { value: 'ninguno', label: 'Ninguno' },
          ]}
        />

        <OptionGroup
          label={t('onboarding.situacion.dineroDisponible')}
          value={data.dineroDisponible}
          onSelect={(v) => onChange({ dineroDisponible: v })}
          options={[
            { value: '$0', label: '$0' },
            { value: '$1-200', label: '$1–200' },
            { value: '$200-500', label: '$200–500' },
            { value: '$500-1000', label: '$500–1,000' },
            { value: '$1000+', label: '$1,000+' },
          ]}
        />

        <OptionGroup
          label={t('onboarding.situacion.presionFinanciera')}
          value={data.presionFinanciera === null ? '' : String(data.presionFinanciera)}
          onSelect={(v) => onChange({ presionFinanciera: v === 'true' })}
          options={[
            { value: 'true', label: 'Sí, tengo presión' },
            { value: 'false', label: 'No, estoy tranquilo/a' },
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
