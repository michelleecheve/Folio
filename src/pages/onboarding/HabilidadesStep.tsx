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

export default function HabilidadesStep({ data, onChange, onNext, onBack }: Props) {
  const { t } = useTranslation()

  const canProceed =
    data.queSabes.trim().length > 0 &&
    data.redesContactos !== null &&
    data.intentosPrevios !== null

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <div style={{ padding: '16px 24px', borderBottom: '1px solid var(--color-border)', display: 'flex', alignItems: 'center', gap: '16px' }}>
        <button onClick={onBack} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0, display: 'flex', color: 'var(--color-text-muted)' }}>
          <ArrowLeft size={20} />
        </button>
        <div>
          <p style={{ fontFamily: 'var(--font-body)', fontSize: '11px', color: 'var(--color-text-muted)', margin: 0, fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Paso 4 de 5
          </p>
          <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: '18px', fontWeight: 700, color: 'var(--color-text)', margin: 0 }}>
            {t('onboarding.habilidades.title')}
          </h2>
        </div>
      </div>

      {/* Formulario */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px', maxWidth: '520px', width: '100%', alignSelf: 'center' }}>
        <TextArea
          label={t('onboarding.habilidades.queSabes')}
          value={data.queSabes}
          onChange={(e) => onChange({ queSabes: e.target.value })}
          placeholder="Ej: diseño gráfico, cocina, carpintería, ventas, programación, idiomas..."
          style={{ minHeight: '80px' }}
        />

        <TextArea
          label={t('onboarding.habilidades.equipoHerramientas')}
          value={data.equipoHerramientas}
          onChange={(e) => onChange({ equipoHerramientas: e.target.value })}
          placeholder="Ej: laptop, cámara, auto, herramientas de carpintería..."
          style={{ minHeight: '72px' }}
        />

        <OptionGroup
          label={t('onboarding.habilidades.redesContactos')}
          sublabel="Amigos, colegas, clientes potenciales que ya te conocen."
          value={data.redesContactos === null ? '' : String(data.redesContactos)}
          onSelect={(v) => onChange({ redesContactos: v === 'true' })}
          options={[
            { value: 'true', label: 'Sí, tengo contactos' },
            { value: 'false', label: 'Empiezo de cero' },
          ]}
        />

        <OptionGroup
          label={t('onboarding.habilidades.intentosPrevios')}
          sublabel="No importa si no funcionó — es información valiosa."
          value={data.intentosPrevios === null ? '' : String(data.intentosPrevios)}
          onSelect={(v) => onChange({ intentosPrevios: v === 'true' })}
          options={[
            { value: 'true', label: 'Sí, he intentado antes' },
            { value: 'false', label: 'Es mi primer intento' },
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
