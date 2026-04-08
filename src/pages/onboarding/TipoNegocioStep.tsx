import { useTranslation } from 'react-i18next'
import { ArrowLeft } from '@phosphor-icons/react'
import type { OnboardingData } from './OnboardingPage'
import TextArea from '../../components/ui/TextArea'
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
  options: { value: string; label: string; desc?: string }[]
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
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'flex-start',
                gap: '2px',
              }}
            >
              <span>{opt.label}</span>
              {opt.desc && (
                <span style={{ fontSize: '11px', opacity: 0.7 }}>{opt.desc}</span>
              )}
            </button>
          )
        })}
      </div>
    </div>
  )
}

export default function TipoNegocioStep({ data, onChange, onNext, onBack }: Props) {
  const { t } = useTranslation()

  const canProceed =
    data.tipoNegocio !== '' &&
    data.tipoOferta !== '' &&
    data.trabajaConEquipo !== null &&
    data.tieneIdea !== null

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <div style={{ padding: '16px 24px', borderBottom: '1px solid var(--color-border)', display: 'flex', alignItems: 'center', gap: '16px' }}>
        <button onClick={onBack} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0, display: 'flex', color: 'var(--color-text-muted)' }}>
          <ArrowLeft size={20} />
        </button>
        <div>
          <p style={{ fontFamily: 'var(--font-body)', fontSize: '11px', color: 'var(--color-text-muted)', margin: 0, fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Paso 5 de 5
          </p>
          <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: '18px', fontWeight: 700, color: 'var(--color-text)', margin: 0 }}>
            {t('onboarding.tipoNegocio.title')}
          </h2>
        </div>
      </div>

      {/* Formulario */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px', maxWidth: '520px', width: '100%', alignSelf: 'center' }}>
        <OptionGroup
          label={t('onboarding.tipoNegocio.digitalFisico')}
          value={data.tipoNegocio}
          onSelect={(v) => onChange({ tipoNegocio: v as 'digital' | 'fisico' })}
          options={[
            { value: 'digital', label: 'Digital', desc: 'Software, cursos, contenido' },
            { value: 'fisico', label: 'Físico', desc: 'Productos, local, servicios presenciales' },
          ]}
        />

        <OptionGroup
          label={t('onboarding.tipoNegocio.productosServicios')}
          value={data.tipoOferta}
          onSelect={(v) => onChange({ tipoOferta: v })}
          options={[
            { value: 'productos', label: 'Productos' },
            { value: 'servicios', label: 'Servicios' },
            { value: 'ambos', label: 'Ambos' },
          ]}
        />

        <OptionGroup
          label={t('onboarding.tipoNegocio.soloEquipo')}
          value={data.trabajaConEquipo === null ? '' : String(data.trabajaConEquipo)}
          onSelect={(v) => onChange({ trabajaConEquipo: v === 'true' })}
          options={[
            { value: 'false', label: 'Solo/a' },
            { value: 'true', label: 'Con equipo' },
          ]}
        />

        <OptionGroup
          label={t('onboarding.tipoNegocio.tieneIdea')}
          value={data.tieneIdea === null ? '' : String(data.tieneIdea)}
          onSelect={(v) => onChange({ tieneIdea: v === 'true' })}
          options={[
            { value: 'true', label: 'Sí, tengo una idea' },
            { value: 'false', label: 'Necesito ayuda para encontrar una' },
          ]}
        />

        {data.tieneIdea === true && (
          <TextArea
            label="Cuéntame sobre tu idea"
            value={data.descripcionIdea}
            onChange={(e) => onChange({ descripcionIdea: e.target.value })}
            placeholder="Describe brevemente en qué consiste tu idea de negocio..."
            style={{ minHeight: '80px' }}
          />
        )}

        {/* Aviso antes de generar el plan */}
        <div style={{
          padding: '14px 16px',
          backgroundColor: 'var(--color-bg-secondary)',
          border: '1px solid var(--color-border)',
        }}>
          <p style={{ fontFamily: 'var(--font-body)', fontSize: '12px', color: 'var(--color-text-muted)', margin: 0, lineHeight: 1.5 }}>
            Al continuar, El Maestro analizará tus datos y generará tu plan personalizado. Puede tardar unos segundos.
          </p>
        </div>
      </div>

      {/* Footer */}
      <div style={{ padding: '16px 24px', borderTop: '1px solid var(--color-border)', maxWidth: '520px', width: '100%', alignSelf: 'center' }}>
        <Button variant="primary" size="lg" fullWidth onClick={onNext} disabled={!canProceed}>
          Generar mi plan con IA →
        </Button>
      </div>
    </div>
  )
}
