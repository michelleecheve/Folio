# FOLIO — Especificaciones Completas del Sistema
> Documento de referencia para Claude Code. Leer completo antes de escribir cualquier línea de código.
> Versión final 4.0 — todos los módulos, funciones y decisiones técnicas aprobadas.

---

## 1. VISIÓN GENERAL

**Fólio** es una plataforma de gestión multi-startup bilingüe (español/inglés) que actúa como mentor, project manager y dashboard CEO al mismo tiempo. Está diseñada para personas sin experiencia en negocios que quieren lanzar y gestionar uno o varios emprendimientos desde cero, con guía paso a paso de una IA llamada **El Maestro**.

### Propósito principal
Llevar al usuario de $0 a $5,000/mes en ingresos, evitando el abandono mediante tareas diarias concretas, proyecciones dinámicas, capacitación continua, mentalidad positiva y un sistema de seguimiento honesto.

### Principios de diseño del producto
- La app le dice al usuario qué hacer hoy, no solo registra lo que ya hizo
- Todo está conectado: una acción en un módulo afecta automáticamente a los demás
- El Maestro IA nunca da consejos genéricos — siempre usa los datos reales del usuario
- Nada se desbloquea artificialmente — todos los módulos están disponibles desde el día 1
- Mobile-first desde el inicio para futura adaptación a app móvil
- Bilingüe desde el inicio: español e inglés
- Multicurrency: el usuario elige su moneda y todo se formatea correctamente
- Detección automática de país, timezone e idioma al registrarse
- Seguridad desde el primer día — no como afterthought
- El éxito es técnico Y mental — capacitación y manifestación son tan importantes como las finanzas

---

## 2. STACK TECNOLÓGICO

| Capa | Tecnología |
|---|---|
| Frontend | React + Vite |
| Lenguaje | TypeScript |
| Estilos | Tailwind CSS (mobile-first) |
| Base de datos | Supabase (PostgreSQL) |
| Autenticación | Supabase Auth |
| Edge Functions | Supabase Edge Functions (Deno) |
| IA Maestro | Anthropic API — solo desde Edge Functions, nunca desde el frontend |
| Estado global | Zustand |
| Tablas y datos | TanStack Table |
| Gráficas | Recharts |
| Iconos | Phosphor Icons |
| Routing | React Router v6 |
| Internacionalización | react-i18next |
| Multicurrency | dinero.js |
| Timezones | date-fns-tz |
| Tipos de cambio | ExchangeRate-API (via Edge Function) |

### Modelos de IA por tarea
| Tarea | Modelo |
|---|---|
| Chat con el usuario | claude-sonnet-4-6 |
| Onboarding inicial | claude-sonnet-4-6 |
| Análisis de finanzas | claude-sonnet-4-6 |
| Tareas automáticas diarias | claude-haiku-4-5-20251001 |
| Alertas automáticas | claude-haiku-4-5-20251001 |
| Resúmenes semanales | claude-haiku-4-5-20251001 |
| Ideas de contenido marketing | claude-haiku-4-5-20251001 |
| Sugerencias de cursos | claude-haiku-4-5-20251001 |
| Afirmaciones personalizadas | claude-haiku-4-5-20251001 |

---

## 3. SEGURIDAD — REGLAS CRÍTICAS

La seguridad no es opcional. Implementar desde el día 1, no al final.

### 3.1 Regla de oro: La API key de Anthropic NUNCA va al frontend

NUNCA llamar a la API de Anthropic directamente desde el cliente React.
SIEMPRE hacerlo a través de Supabase Edge Functions.

```
❌ INCORRECTO — desde el frontend:
fetch('https://api.anthropic.com/v1/messages', {
  headers: { 'x-api-key': import.meta.env.VITE_ANTHROPIC_KEY }
})

✅ CORRECTO — desde Edge Function:
supabase.functions.invoke('maestro-chat', { body: { mensaje } })
```

### 3.2 Edge Functions — qué va ahí obligatoriamente

- **maestro-chat** — toda comunicación con la API de Anthropic
- **maestro-tasks** — generación automática de tareas diarias
- **maestro-alerts** — detección de alertas proactivas
- **verify-credits** — verificar y descontar créditos IA antes de cada llamada
- **exchange-rates** — obtener tipos de cambio (upsert con id=1)
- **create-startup** — validar límites del plan antes de crear (Free: máx 1, Pro: máx 3, CEO: ilimitado)
- **create-curso** — validar límite de cursos antes de crear (Free: máx 5 cursos activos simultáneos)
- **generate-affirmation** — generar afirmaciones personalizadas con IA
- **suggest-courses** — sugerir cursos según habilidades detectadas
- **reset-credits-cron** — reset mensual de créditos IA (ejecutado via Supabase pg_cron)
- **webhooks** — cualquier webhook de terceros

### 3.3 Variables de entorno

En el frontend (.env) — solo claves públicas:
```
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=
```

En Supabase Secrets — claves privadas, NUNCA en el frontend:
```
ANTHROPIC_API_KEY=
EXCHANGE_RATE_API_KEY=
```

### 3.4 Row Level Security (RLS)

Habilitar RLS en TODAS las tablas sin excepción.

```sql
ALTER TABLE nombre_tabla ENABLE ROW LEVEL SECURITY;
CREATE POLICY "usuarios_solo_ven_sus_datos"
ON nombre_tabla FOR ALL
USING (auth.uid() = user_id);
```

### 3.5 Validación de datos
- Validar SIEMPRE en el servidor (Edge Functions), nunca solo en el cliente
- Sanitizar todos los inputs antes de guardar en base de datos
- Usar tipos de TypeScript estrictos
- Nunca confiar en datos del frontend sin validarlos

### 3.6 Rate limiting en Edge Functions
```typescript
const RATE_LIMITS = {
  'maestro-chat': { requests: 60, window: '1m' },
  'create-startup': { requests: 10, window: '1h' },
  'maestro-tasks': { requests: 5, window: '1d' },
  'generate-affirmation': { requests: 20, window: '1d' },
  'suggest-courses': { requests: 10, window: '1d' },
}
```

### 3.7 Headers de seguridad
```
X-Frame-Options: DENY
X-Content-Type-Options: nosniff
Referrer-Policy: strict-origin-when-cross-origin
Content-Security-Policy: default-src 'self'
```

### 3.8 Límite de créditos IA
Verificar créditos SIEMPRE en Edge Function verify-credits, nunca en el frontend.
Las llamadas automáticas del sistema NO consumen créditos del usuario.
Reset automático el día 1 de cada mes con cron job de Supabase.

### 3.9 Checklist de seguridad antes de deploy
- [ ] RLS habilitado en todas las tablas
- [ ] API key de Anthropic solo en Supabase Secrets
- [ ] Ninguna key secreta en variables VITE_
- [ ] Rate limiting en todas las Edge Functions
- [ ] Validación de inputs en servidor
- [ ] Headers de seguridad configurados
- [ ] Logs de errores sin información sensible
- [ ] HTTPS forzado en producción

---

## 4. ARQUITECTURA DE CARPETAS

```
folio/
├── src/
│   ├── components/
│   │   ├── ui/
│   │   │   ├── Button.tsx
│   │   │   ├── IconButton.tsx
│   │   │   ├── ConfirmDialog.tsx
│   │   │   ├── Input.tsx
│   │   │   ├── Select.tsx
│   │   │   ├── DatePicker.tsx
│   │   │   ├── TextArea.tsx
│   │   │   ├── Toggle.tsx
│   │   │   ├── SearchBar.tsx
│   │   │   ├── FilterByDate.tsx
│   │   │   ├── FilterByCategory.tsx
│   │   │   ├── SortControl.tsx
│   │   │   ├── Table.tsx
│   │   │   ├── TableRow.tsx
│   │   │   ├── EmptyState.tsx
│   │   │   ├── Pagination.tsx
│   │   │   ├── Badge.tsx
│   │   │   ├── StatusDot.tsx
│   │   │   ├── Toast.tsx
│   │   │   ├── LoadingSpinner.tsx
│   │   │   ├── ProgressBar.tsx
│   │   │   ├── PageHeader.tsx
│   │   │   ├── SectionDivider.tsx
│   │   │   └── Stat.tsx
│   │   ├── Sidebar.tsx
│   │   ├── MaestroChat.tsx
│   │   └── StartupSwitcher.tsx
│   │
│   ├── pages/
│   │   ├── onboarding/
│   │   │   ├── OnboardingPage.tsx
│   │   │   ├── WelcomeStep.tsx
│   │   │   ├── SituacionStep.tsx
│   │   │   ├── RutinaStep.tsx
│   │   │   ├── MetaStep.tsx
│   │   │   ├── HabilidadesStep.tsx
│   │   │   ├── TipoNegocioStep.tsx
│   │   │   └── ResultadoStep.tsx
│   │   │
│   │   ├── dashboard/
│   │   │   ├── DashboardPage.tsx
│   │   │   ├── StartupList.tsx
│   │   │   ├── HealthScore.tsx
│   │   │   ├── ResumenGlobal.tsx
│   │   │   └── ProyeccionGlobal.tsx
│   │   │
│   │   ├── goals/
│   │   │   ├── GoalsPage.tsx
│   │   │   ├── Roadmap.tsx
│   │   │   ├── GoalsList.tsx
│   │   │   ├── GoalDetail.tsx
│   │   │   ├── GoalForm.tsx
│   │   │   └── ProyeccionChart.tsx
│   │   │
│   │   ├── tasks/
│   │   │   ├── TasksPage.tsx
│   │   │   ├── TaskList.tsx
│   │   │   ├── TaskItem.tsx
│   │   │   ├── StreakBar.tsx
│   │   │   └── TaskForm.tsx
│   │   │
│   │   ├── finance/
│   │   │   ├── FinancePage.tsx
│   │   │   ├── ResumenFinanciero.tsx
│   │   │   ├── MovimientosList.tsx
│   │   │   ├── MovimientoForm.tsx
│   │   │   ├── RunwayIndicator.tsx
│   │   │   └── ProyeccionIngresos.tsx
│   │   │
│   │   ├── crm/
│   │   │   ├── CRMPage.tsx
│   │   │   ├── Pipeline.tsx
│   │   │   ├── PipelineColumn.tsx
│   │   │   ├── ClienteCard.tsx
│   │   │   ├── ClienteDetalle.tsx
│   │   │   ├── ClienteForm.tsx
│   │   │   └── MetricasCRM.tsx
│   │   │
│   │   ├── inventory/
│   │   │   ├── InventoryPage.tsx
│   │   │   ├── ProductosList.tsx
│   │   │   ├── ProductoForm.tsx
│   │   │   ├── AlertasStock.tsx
│   │   │   └── ProveedoresList.tsx
│   │   │
│   │   ├── marketing/
│   │   │   ├── MarketingPage.tsx
│   │   │   ├── Calendario.tsx
│   │   │   ├── PostForm.tsx
│   │   │   ├── CampanasList.tsx
│   │   │   ├── BibliotecaIdeas.tsx
│   │   │   └── MetricasCanales.tsx
│   │   │
│   │   ├── team/
│   │   │   ├── TeamPage.tsx
│   │   │   ├── MiembrosList.tsx
│   │   │   ├── MiembroForm.tsx
│   │   │   ├── TareasEquipo.tsx
│   │   │   └── DesempenoTable.tsx
│   │   │
│   │   ├── capacitacion/
│   │   │   ├── CapacitacionPage.tsx
│   │   │   ├── CursosList.tsx
│   │   │   ├── CursoForm.tsx
│   │   │   ├── CursoDetalle.tsx
│   │   │   ├── ProgresoEstudio.tsx
│   │   │   └── InversionEducativa.tsx
│   │   │
│   │   ├── manifestacion/
│   │   │   ├── ManifestacionPage.tsx
│   │   │   ├── AfirmacionDiaria.tsx
│   │   │   ├── BibliotecaAfirmaciones.tsx
│   │   │   ├── AfirmacionForm.tsx
│   │   │   └── RachaManifestacion.tsx
│   │   │
│   │   └── legal/
│   │       ├── PrivacyPolicyPage.tsx
│   │       └── TermsPage.tsx
│   │
│   ├── lib/
│   │   ├── supabase.ts
│   │   ├── currency.ts
│   │   ├── dates.ts
│   │   └── helpers.ts
│   │
│   ├── store/
│   │   ├── useAuthStore.ts
│   │   ├── useStartupStore.ts
│   │   └── useMaestroStore.ts
│   │
│   ├── types/
│   │   ├── startup.ts
│   │   ├── goals.ts
│   │   ├── tasks.ts
│   │   ├── finance.ts
│   │   ├── crm.ts
│   │   ├── inventory.ts
│   │   ├── marketing.ts
│   │   ├── team.ts
│   │   ├── capacitacion.ts
│   │   └── manifestacion.ts
│   │
│   ├── hooks/
│   │   ├── useStartup.ts
│   │   ├── useGoals.ts
│   │   ├── useTasks.ts
│   │   ├── useFinance.ts
│   │   ├── useCRM.ts
│   │   ├── useInventory.ts
│   │   ├── useMarketing.ts
│   │   ├── useTeam.ts
│   │   ├── useCapacitacion.ts
│   │   ├── useManifestacion.ts
│   │   └── useMaestro.ts
│   │
│   └── locales/
│       ├── es.json
│       └── en.json
│
├── supabase/
│   ├── functions/
│   │   ├── maestro-chat/
│   │   │   └── index.ts
│   │   ├── maestro-tasks/
│   │   │   └── index.ts
│   │   ├── maestro-alerts/
│   │   │   └── index.ts
│   │   ├── verify-credits/
│   │   │   └── index.ts
│   │   ├── exchange-rates/
│   │   │   └── index.ts
│   │   ├── create-startup/
│   │   │   └── index.ts
│   │   ├── generate-affirmation/
│   │   │   └── index.ts
│   │   └── suggest-courses/
│   │       └── index.ts
│   │
│   └── migrations/
│       ├── 001_profiles.sql
│       ├── 002_startups.sql
│       ├── 003_goals.sql
│       ├── 004_tasks.sql
│       ├── 005_finance.sql       -- movimientos (después de leads y productos)
│       ├── 006_crm.sql           -- leads
│       ├── 007_inventory.sql     -- productos
│       ├── 008_marketing.sql     -- campanas + posts
│       ├── 009_team.sql          -- miembros
│       ├── 010_capacitacion.sql  -- cursos
│       ├── 011_manifestacion.sql -- afirmaciones + registros_manifestacion
│       ├── 012_maestro.sql       -- maestro_conversaciones + maestro_mensajes
│       ├── 013_exchange_rates.sql
│       └── 014_cron_reset_credits.sql
│
└── FOLIO_SPEC.md
```

---

## 5. DISEÑO VISUAL

### Identidad
- **Nombre:** Fólio
- **Concepto:** Portafolio de empresas, organizado y vivo
- **Estilo:** Minimalista funcional — Notion meets Linear
- **Modo:** Light mode (V1)

### Paleta de colores
```css
--color-bg:           #FFFFFF;
--color-bg-secondary: #F7F7F5;
--color-border:       #E8E8E4;
--color-text:         #1A1A1A;
--color-text-muted:   #7A7A72;
--color-accent:       #1A1A1A;
--color-success:      #3DB87A;
--color-warning:      #F5A623;
--color-danger:       #E5534B;
```

### Tipografía
```css
--font-heading: 'Fraunces', serif;
--font-body:    'DM Sans', sans-serif;
--font-mono:    'JetBrains Mono', monospace;
```
Importar desde Google Fonts en index.html.

### Reglas de estilo estrictas — SIN EXCEPCIONES
- `border-radius: 0` en absolutamente todo
- Sin cards redondeadas — si se agrupa, usar folder cuadrado con borde `1px solid var(--color-border)`
- Sin sombras — solo bordes `1px` para separar
- Sin gradientes — colores planos únicamente
- Mucho espacio en blanco
- Datos y métricas en `font-mono`
- Títulos de página en `font-heading`
- Todo lo demás en `font-body`
- Excepción de diseño: el módulo de Manifestación usa tipografía grande en Fraunces centrada, pantalla limpia sin elementos de navegación visibles

### Layout
```
┌────────────────────────────────────────────┐
│ Sidebar izquierdo fijo (240px desktop)     │
│ Colapsable en móvil → hamburger menu       │
├──────────┬─────────────────────────────────┤
│ Fólio    │                                 │
│ ──────   │  Contenido principal            │
│ Dashboard│  (scroll vertical)              │
│          │                                 │
│ Startup ▾│                                 │
│  Goals   │                                 │
│  Tareas  │                                 │
│  Finanzas│                                 │
│  CRM     │                                 │
│  Invent. │                                 │
│  Market. │                                 │
│  Equipo  │                                 │
│          │                                 │
│ Global   │                                 │
│  Capacit.│                                 │
│  Manifes.│                                 │
│          │                                 │
│ + Nuevo  │                                 │
│ ──────   │                                 │
│ 🤖 IA   │                                 │
│ ⚙ Config│                                 │
└──────────┴─────────────────────────────────┘
```

Nota: Capacitación y Manifestación son módulos **globales** — no pertenecen a un startup específico sino al usuario. Viven en una sección separada del sidebar.

### Mobile-first
- Sidebar colapsable en pantallas < 768px
- Tablas con scroll horizontal en móvil
- Breakpoints de Tailwind: `sm:`, `md:`, `lg:`
- Botones y áreas táctiles mínimo 44px de alto en móvil
- Toda la lógica preparada para reutilizar en React Native (V3)

---

## 6. INTERNACIONALIZACIÓN (i18n)

- Librería: **react-i18next**
- Archivos: `src/locales/es.json` y `src/locales/en.json`
- Detección automática desde `navigator.language` al registrarse
- Se guarda en perfil de Supabase para persistir entre sesiones
- Cambiable desde Perfil en cualquier momento
- Nunca texto hardcodeado en componentes — siempre `t('clave')`
- El Maestro responde siempre en el idioma activo del usuario
- Las afirmaciones de Manifestación tienen versión en español e inglés

---

## 7. MULTICURRENCY

- Librería: **dinero.js**
- Tipos de cambio: **ExchangeRate-API** via Edge Function (actualizar cada 24h)
- Moneda base interna: USD
- Montos guardados en USD + moneda local en Supabase
- Al mostrar, convertir y formatear con dinero.js
- Monedas soportadas: USD, MXN, EUR, COP, ARS, CLP, PEN, BRL, CAD, GBP, CRC, GTQ, HNL, NIO, DOP, BOB, PYG, UYU

---

## 8. DETECCIÓN DE PAÍS Y TIMEZONE

Al registrarse, detectar automáticamente timezone, idioma, país y sugerir moneda.
Todo editable desde Perfil. Usar **date-fns-tz** en toda la app.

---

## 9. LÍMITE DE CRÉDITOS IA

| Plan | Créditos IA / mes | Reset |
|---|---|---|
| Free | 20 mensajes | Día 1 de cada mes |
| Pro | 500 mensajes | Día 1 de cada mes |
| CEO | 2,000 mensajes | Día 1 de cada mes |

- Verificar y descontar SIEMPRE en Edge Function verify-credits
- Llamadas automáticas del sistema NO consumen créditos del usuario
- Avisar cuando queda el 20% de créditos
- Reset automático el día 1 de cada mes

---

## 10. ONBOARDING — LA ENTREVISTA INICIAL

Se ejecuta una sola vez al registrarse. Usa claude-sonnet-4-6 via Edge Function.

**Paso 1 — Bienvenida:** presentación del Maestro, qué es Fólio, botón para comenzar.

**Paso 2 — Situación actual:** nombre, edad, país, trabajo/estudios, dinero disponible, presión financiera.

**Paso 3 — Rutina real:** hora en que se despierta, horario libre, horas disponibles al día, fines de semana.

**Paso 4 — Meta de ingresos:** cuánto quiere ganar/mes, para cuándo, si reemplaza trabajo actual, disposición a no ganar los primeros 30-60 días.

**Paso 5 — Habilidades y recursos:** qué sabe hacer, equipo/herramientas, red de contactos, intentos previos.

**Paso 6 — Tipo de negocio:** digital o físico, productos o servicios, solo o con equipo, tiene idea o necesita ayuda.

**Paso 7 — Resultado generado por IA:** perfil de emprendedor, meta recalibrada, ventana de trabajo, startup recomendado, roadmap de 90 días, primeras 3 tareas.

### Tabla de recalibración
```
1h/día  + $0        → $200-500/mes en 90 días
2h/día  + $0        → $500-1,000/mes en 90 días
2h/día  + $500+     → $1,000-2,500/mes en 90 días
4h/día  + $0        → $1,000-2,000/mes en 90 días
4h/día  + $1,000+   → $2,500-5,000/mes en 90 días
6h+/día + cualquiera → $5,000+/mes posible
```

---

## 11. CEO DASHBOARD

Vista macro de todos los startups. Pantalla de inicio después del onboarding.

- Lista de startups con health score (1-100)
- Ingresos totales del mes
- Tareas pendientes de hoy (todos los startups)
- Streak actual y racha de manifestación
- Proyección global de ingresos
- Alertas activas
- Cursos en progreso (resumen rápido)
- Afirmación del día (widget pequeño, opcional)
- Botón crear nuevo startup

### Health Score (1-100)
- Tareas completadas esta semana: 25%
- Ingresos vs meta del mes: 25%
- Leads activos en CRM: 20%
- Streak de días activos: 15%
- Racha de manifestación: 10%
- Cursos en progreso: 5%

---

## 12. MÓDULOS DE STARTUP (por cada startup)

### 12.1 ROADMAP & GOALS
- Línea de tiempo: Fundación → Primeros Ingresos → Sistemas → Escala
- Goals S.M.A.R.T.: qué lograr, cómo medirlo, fecha, por qué, tareas asociadas, % automático
- Jerarquía: Meta grande → Mensual → Semanal
- Proyección dinámica: ritmo actual vs ritmo necesario

**Conexiones:** tarea completada → % sube | ingreso → proyección actualizada | cliente cerrado → conteo sube | post publicado → meta de contenido avanza | curso completado → habilidad disponible

---

### 12.2 TAREAS DEL DÍA
- Generación automática via Edge Function (Haiku): 3-5 tareas/día
- Basadas en: fase del negocio, horario disponible, goals en riesgo, tareas pendientes de ayer, cursos en progreso
- Cada tarea: descripción accionable, tiempo estimado, goal asociada, dificultad (🟢🟡🔴), tipo
- Tipos: 📞 Comercial / 🛠️ Construcción / 📱 Contenido / 📊 Administración / 🧠 Aprendizaje / 📚 Estudio
- Streak: día completado = 70%+ de tareas marcadas
- Si desaparece 3+ días: el Maestro recalibra sin perder progreso

---

### 12.3 FINANZAS
- Registro: tipo, monto, categoría, fecha, nota
- Categorías incluyen: Capacitación/Educación como categoría de gasto
- Dashboard: ingresos vs meta, gastos por categoría, ganancia neta, margen, runway, comparativa mensual
- Proyecciones: optimista/realista/pesimista
- Flujo de caja semanal con alerta de mes negativo
- Estimado de impuestos según país

**Conexiones:** venta CRM → ingreso | producto vendido → ingreso + baja stock | campaña pagada → gasto | pago empleado → gasto nómina | curso registrado → gasto educación

---

### 12.4 CRM / CLIENTES
- Pipeline kanban: Lead frío → Contactado → Interesado → Propuesta enviada → Cliente ✅
- Alertas: sin movimiento 7+ días | propuesta sin respuesta 5+ días | cliente sin compra reciente
- Métricas: leads activos, tasa conversión, valor pipeline, tiempo para cerrar, mejor canal

---

### 12.5 INVENTARIO
Aplica a físicos Y digitales. Tipos: Físico / Digital / Servicio.
Alertas: stock bajo | sin movimiento 30+ días | margen negativo | producto estrella.

---

### 12.6 MARKETING
Canales: Instagram, TikTok, LinkedIn, Facebook, Twitter/X, YouTube, WhatsApp, Email, Google Ads.
Máximo 2 canales prioritarios en V1. Publicación directa en redes es V2.

---

### 12.7 EQUIPO
Para empleados, freelancers y socios. Disponible desde día 1.
Permisos: solo tareas / módulo completo / todo el startup / acceso total.

---

## 13. MÓDULOS GLOBALES (pertenecen al usuario, no a un startup específico)

### 13.1 📚 CAPACITACIÓN

Este módulo registra y da seguimiento a todos los cursos, certificaciones, talleres y capacitaciones del usuario — pasados, actuales y planeados — para mejorar sus negocios o implementar nuevos servicios.

**Lista de cursos / capacitaciones**
Cada curso tiene:
- Nombre del curso o programa
- Plataforma o institución (Udemy, Coursera, YouTube, presencial, institución propia, etc.)
- Estado: Planeado / En progreso / Completado / Abandonado
- Fecha de inicio real o estimada
- Fecha meta de terminar
- Costo (puede ser $0 si es gratuito)
- Moneda del costo (usa la moneda del usuario)
- A qué startup está relacionado (puede ser "General" si aplica a todos)
- Qué habilidad o área cubre (ventas, diseño, programación, marketing, finanzas, etc.)
- % de avance (entrada manual)
- Notas y aprendizajes clave
- Certificado obtenido: sí/no
- Link al curso (opcional)

**Vista de progreso de estudio**
- Cursos activos con barra de progreso
- Horas estimadas restantes
- Próxima sesión de estudio (tarea generada automáticamente)
- Historial de cursos completados con fechas y certificados

**Inversión educativa**
- Total invertido en capacitación (mes actual, año, histórico)
- Desglose por categoría de habilidad
- ROI estimado: el Maestro analiza si los cursos tomados están generando resultados en los startups relacionados
- Comparativa: cuánto inviertes en educación vs cuánto estás generando

**Lo que el Maestro hace aquí (via Edge Function suggest-courses con Haiku):**
- Cuando detecta que el usuario necesita una habilidad que no tiene, sugiere cursos específicos con plataforma recomendada
- Si un curso lleva 2+ semanas sin avance, genera tarea en Tareas del Día: "Dedica 30 min hoy a tu curso de X"
- Al completar un curso, celebra el logro y pregunta cómo va a aplicar lo aprendido en su negocio
- Sugiere el siguiente curso lógico después de completar uno
- Si el usuario agrega un nuevo servicio o startup, sugiere capacitación relevante

**Conexiones automáticas:**
- Costo del curso → gasto en Finanzas categorizado como "Capacitación"
- Curso en progreso → tarea de estudio generada en Tareas del Día (tipo 📚 Estudio)
- Curso completado → habilidad disponible visible en perfil del usuario
- Sugerencia de curso → aparece en Tareas del Día como tarea de tipo Aprendizaje

---

### 13.2 🌟 MANIFESTACIÓN

Un espacio diario de mentalidad positiva. El usuario repite sus afirmaciones como ritual de arranque antes de comenzar el día. Aparece como widget opcional en el dashboard y tiene su propia sección completa.

**Flujo diario (opcional, no forzado)**
Al abrir la app por primera vez en el día, aparece un prompt suave:
*"¿Listo para manifestar tu éxito de hoy?"* — con botón para ver la afirmación del día o saltar.

Si el usuario elige ver la afirmación:
- Pantalla limpia, tipografía grande en Fraunces centrada
- Sin elementos de navegación visibles — solo la afirmación
- Botón simple: "Lo afirmo hoy ✓"
- La racha de manifestación sube al confirmarlo

**Biblioteca de afirmaciones**
Afirmaciones prediseñadas organizadas por categoría, disponibles en español e inglés:

- 💰 **Dinero y abundancia**
  - "El dinero fluye hacia mí con facilidad y abundancia"
  - "Atraigo oportunidades de ingreso constantemente"
  - "Mis finanzas crecen cada día más"
  - "Soy un imán para el dinero y la prosperidad"
  - "No me faltará dinero — la abundancia es mi estado natural"

- 💪 **Determinación y disciplina**
  - "Soy capaz de completar todo lo que me propongo"
  - "Mi disciplina diaria construye mi éxito"
  - "Cada tarea completada me acerca más a mi meta"
  - "Soy constante y no abandono mis proyectos"
  - "Tengo la fuerza para superar cualquier obstáculo"

- 🚀 **Éxito del negocio**
  - "Mi negocio crece y prospera cada día"
  - "Determino que este proyecto será exitoso y me dará mucho dinero"
  - "Mis clientes me encuentran con facilidad"
  - "Ofrezco tanto valor que mis clientes regresan siempre"
  - "Mi startup cambia vidas y genera riqueza"

- 🧠 **Mentalidad de crecimiento**
  - "Los obstáculos son oportunidades disfrazadas"
  - "Aprendo algo nuevo cada día que me hace mejor empresario"
  - "Cada error me enseña y me fortalece"
  - "Tengo la mentalidad de un CEO exitoso"
  - "Pienso en grande y actúo con intención"

- 🎯 **Enfoque y claridad**
  - "Me enfoco en lo que me acerca a mis metas"
  - "Priorizo las acciones de mayor impacto"
  - "Tengo claridad sobre mi propósito y mis metas"
  - "Cada día sé exactamente qué debo hacer"

- ✨ **Personalizadas** — las que el usuario escribe o el Maestro genera

**Afirmaciones personalizadas con IA (via Edge Function generate-affirmation con Haiku)**
El Maestro genera afirmaciones usando el contexto real del usuario:
- Con el nombre del startup: *"Mi agencia digital es próspera, exitosa y me genera $5,000 al mes"*
- Con la meta específica: *"Para octubre tengo $3,000 mensuales de ingreso constante"*
- Según la fase del negocio: si está en Fundación, afirmaciones de inicio; si está escalando, afirmaciones de abundancia
- Según el estado emocional detectado: si lleva días sin completar tareas, el Maestro sugiere afirmaciones de determinación; si acaba de lograr una meta, afirmaciones de celebración y abundancia

**Gestión de afirmaciones**
- El usuario puede marcar favoritas
- Puede crear las suyas propias (texto libre)
- Puede solicitar al Maestro que genere nuevas personalizadas
- Puede desactivar afirmaciones que no resuenen con él
- Puede asignar una afirmación específica como "la del día"
- O activar modo aleatorio: cada día el sistema elige una diferente

**Racha de manifestación**
- Contador independiente del streak de tareas
- Día de manifestación = afirmación del día confirmada
- Visible en el dashboard y en el sidebar
- El Maestro menciona la racha de manifestación en sus análisis semanales

**Estadísticas de manifestación**
- Racha actual y racha más larga
- Total de días manifestados
- Afirmaciones más usadas
- Correlación suave: días que manifestaste vs días que completaste más tareas (motivacional, no científico)

**Lo que el Maestro hace aquí:**
- Sugiere afirmaciones según fase del negocio y contexto emocional
- Genera afirmaciones personalizadas con datos reales del usuario
- Menciona la racha de manifestación en el resumen semanal
- Si el usuario lleva 5+ días sin manifestar, le pregunta cómo está y le recuerda el ritual

---

## 14. EL MAESTRO IA

Chat flotante siempre visible. Toda comunicación con Anthropic pasa obligatoriamente por Edge Functions.
Usa claude-sonnet-4-6 para chat/onboarding/análisis y claude-haiku-4-5-20251001 para tareas automáticas.

### Modos
- 💬 Chat libre
- 📋 Modo guía (onboarding)
- 🔔 Modo proactivo (alertas y tareas automáticas)
- 📊 Modo análisis (resumen ejecutivo bajo demanda)
- 🆘 Modo rescate (recalibración si usuario desaparece)
- 📚 Modo mentor (sugerencias de capacitación)
- 🌟 Modo motivacional (afirmaciones y mentalidad)

### System prompt dinámico
```typescript
const buildMaestroContext = (user, startup, currentModule) => `
Eres el Maestro de Fólio. Mentor de negocios con 20 años de experiencia.
Directo, honesto y motivador — nunca condescendiente.
Nunca das consejos genéricos. Siempre usas los datos reales del usuario.
Máximo 3 párrafos cortos por respuesta.
Responde siempre en ${user.idioma === 'es' ? 'español' : 'English'}.
Cuando el módulo sea Manifestación, adopta un tono más cálido, inspirador y positivo.
Cuando el módulo sea Capacitación, adopta un tono de mentor educativo y estratégico.

USUARIO: ${user.nombre}, ${user.edad} años, ${user.pais}
HORARIO: ${user.horarioTrabajo} (${user.horasDia}h/día)
STREAK TAREAS: ${user.streak} días
RACHA MANIFESTACIÓN: ${user.rachaManifestacion} días
MONEDA: ${user.moneda}

STARTUP ACTIVO: ${startup.nombre} | FASE: ${startup.fase}
META: ${formatCurrency(startup.metaIngresos, user.moneda)}/mes
PROGRESO: ${formatCurrency(startup.ingresosActuales, user.moneda)} (${startup.progresoPct}%)
FECHA LÍMITE: ${startup.fechaMeta}

FINANZAS:
Ingresos: ${formatCurrency(startup.ingresos, user.moneda)}
Gastos: ${formatCurrency(startup.gastos, user.moneda)}
Ganancia: ${formatCurrency(startup.ganancia, user.moneda)}
Runway: ${startup.runway} meses

TAREAS RECIENTES:
${startup.tareasRecientes.map(t => `- ${t.completada ? '✅' : '❌'} ${t.descripcion}`).join('\n')}

PIPELINE: ${startup.leadsActivos} leads | ${startup.tasaConversion}% conversión

CAPACITACIÓN:
Cursos en progreso: ${user.cursosEnProgreso}
Inversión educativa este mes: ${formatCurrency(user.inversionEducativa, user.moneda)}

MÓDULO ACTUAL: ${currentModule}
`
```

### Memoria entre sesiones (Supabase)
- Resumen de las últimas 5 conversaciones
- Decisiones importantes del usuario
- Consejos ya dados (para no repetirse)
- Afirmaciones favoritas del usuario
- Habilidades adquiridas por cursos completados

### Proactividad automática (Edge Functions con Haiku)
- Generar tareas del día cada mañana según timezone
- Detectar cursos sin avance 2+ semanas → tarea de estudio
- Detectar leads sin seguimiento 7+ días
- Detectar meses que van a cerrar negativos
- Resumen semanal cada lunes (incluye racha de manifestación)
- Sugerir nuevo curso al completar uno
- Reenganche si usuario inactivo 3+ días

---

## 15. BASE DE DATOS — SUPABASE

```sql
-- Perfiles
profiles (
  id uuid references auth.users PRIMARY KEY,
  nombre text NOT NULL,
  edad integer,
  pais text,
  pais_codigo text,
  timezone text DEFAULT 'America/Mexico_City',
  idioma text DEFAULT 'es',
  moneda text DEFAULT 'MXN',
  horario_trabajo text,
  horas_dia integer,
  trabaja_fines_semana boolean DEFAULT true,
  onboarding_completado boolean DEFAULT false,
  streak integer DEFAULT 0,
  racha_manifestacion integer DEFAULT 0,
  ultima_manifestacion date,
  ultima_actividad timestamp,
  plan text DEFAULT 'free',
  creditos_ia_usados integer DEFAULT 0,
  creditos_ia_limite integer DEFAULT 20,
  creditos_ia_reset_fecha date,
  created_at timestamp DEFAULT now()
)

-- Startups
startups (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid references profiles NOT NULL,
  nombre text NOT NULL,
  tipo text,
  descripcion text,
  fase text DEFAULT 'fundacion',
  meta_ingresos numeric DEFAULT 0,
  meta_ingresos_usd numeric DEFAULT 0,
  fecha_meta date,
  health_score integer DEFAULT 0,
  activo boolean DEFAULT true,
  created_at timestamp DEFAULT now()
)

-- Goals / Roadmap
goals (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  startup_id uuid references startups NOT NULL,
  user_id uuid references profiles NOT NULL,
  goal_padre_id uuid references goals,          -- jerarquía: grande → mensual → semanal
  titulo text NOT NULL,
  descripcion text,
  tipo text DEFAULT 'mensual',                  -- grande | mensual | semanal
  meta_valor numeric,
  meta_unidad text,                             -- ingresos | clientes | posts | tareas
  progreso_actual numeric DEFAULT 0,
  porcentaje numeric DEFAULT 0,
  fecha_inicio date,
  fecha_meta date,
  por_que text,
  estado text DEFAULT 'activo',                 -- activo | completado | pausado
  created_at timestamp DEFAULT now()
)

-- Tareas del día
tasks (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  startup_id uuid references startups NOT NULL,
  user_id uuid references profiles NOT NULL,
  goal_id uuid references goals,
  descripcion text NOT NULL,
  tipo text,           -- comercial | construccion | contenido | administracion | aprendizaje | estudio
  dificultad text DEFAULT 'media',              -- baja | media | alta
  tiempo_estimado_min integer,
  completada boolean DEFAULT false,
  fecha_para date NOT NULL,
  fecha_completada timestamp,
  generada_por_ia boolean DEFAULT false,
  created_at timestamp DEFAULT now()
)

-- Finanzas
movimientos (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  startup_id uuid references startups NOT NULL,
  user_id uuid references profiles NOT NULL,
  tipo text NOT NULL,                           -- ingreso | gasto
  monto numeric NOT NULL,
  monto_usd numeric NOT NULL,
  moneda text NOT NULL,
  categoria text NOT NULL,
  descripcion text,
  fecha date NOT NULL,
  nota text,
  lead_id uuid references leads,               -- si proviene de un cierre en CRM
  producto_id uuid references productos,        -- si proviene de venta de inventario
  miembro_id uuid references miembros,          -- si es pago de nómina
  curso_id uuid references cursos,              -- si es gasto de capacitación
  created_at timestamp DEFAULT now()
)

-- CRM / Clientes
leads (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  startup_id uuid references startups NOT NULL,
  user_id uuid references profiles NOT NULL,
  nombre text NOT NULL,
  empresa text,
  email text,
  telefono text,
  canal text,          -- instagram | linkedin | referido | whatsapp | facebook | otro
  etapa text DEFAULT 'lead_frio',
    -- lead_frio | contactado | interesado | propuesta_enviada | cliente
  valor_estimado numeric DEFAULT 0,
  valor_estimado_usd numeric DEFAULT 0,
  moneda text,
  notas text,
  ultima_actividad timestamp DEFAULT now(),
  created_at timestamp DEFAULT now()
)

-- Inventario
productos (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  startup_id uuid references startups NOT NULL,
  user_id uuid references profiles NOT NULL,
  nombre text NOT NULL,
  tipo text DEFAULT 'fisico',                   -- fisico | digital | servicio
  descripcion text,
  precio numeric NOT NULL,
  precio_usd numeric NOT NULL,
  moneda text NOT NULL,
  costo numeric DEFAULT 0,
  costo_usd numeric DEFAULT 0,
  stock_actual integer,                         -- null si es servicio o digital
  stock_minimo integer,
  proveedor text,
  activo boolean DEFAULT true,
  created_at timestamp DEFAULT now()
)

-- Marketing — campañas
campanas (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  startup_id uuid references startups NOT NULL,
  user_id uuid references profiles NOT NULL,
  nombre text NOT NULL,
  objetivo text,
  canal text,
  presupuesto numeric DEFAULT 0,
  presupuesto_usd numeric DEFAULT 0,
  moneda text,
  fecha_inicio date,
  fecha_fin date,
  estado text DEFAULT 'activa',                 -- activa | pausada | finalizada
  created_at timestamp DEFAULT now()
)

-- Marketing — posts / calendario
posts (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  startup_id uuid references startups NOT NULL,
  user_id uuid references profiles NOT NULL,
  campana_id uuid references campanas,
  canal text NOT NULL,
  titulo text,
  contenido text,
  tipo_contenido text,   -- imagen | video | texto | carrusel | reel | historia
  fecha_programada date,
  fecha_publicado date,
  estado text DEFAULT 'borrador',               -- borrador | programado | publicado | cancelado
  generado_por_ia boolean DEFAULT false,
  created_at timestamp DEFAULT now()
)

-- Equipo
miembros (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  startup_id uuid references startups NOT NULL,
  user_id uuid references profiles NOT NULL,
  nombre text NOT NULL,
  rol text,
  tipo text DEFAULT 'empleado',                 -- empleado | freelancer | socio
  email text,
  telefono text,
  pago_mensual numeric DEFAULT 0,
  pago_mensual_usd numeric DEFAULT 0,
  moneda text,
  permiso text DEFAULT 'solo_tareas',
    -- solo_tareas | modulo_completo | todo_startup | acceso_total
  activo boolean DEFAULT true,
  created_at timestamp DEFAULT now()
)

-- Capacitación
cursos (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid references profiles NOT NULL,
  startup_id uuid references startups,
  nombre text NOT NULL,
  plataforma text,
  institucion text,
  estado text DEFAULT 'planeado',
  fecha_inicio date,
  fecha_meta_termino date,
  fecha_completado date,
  costo numeric DEFAULT 0,
  costo_usd numeric DEFAULT 0,
  moneda text,
  categoria_habilidad text,
  porcentaje_avance integer DEFAULT 0,
  notas text,
  aprendizajes_clave text,
  certificado_obtenido boolean DEFAULT false,
  link_curso text,
  created_at timestamp DEFAULT now()
)

-- Manifestación
afirmaciones (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid references profiles NOT NULL,
  texto text NOT NULL,
  texto_en text,
  categoria text NOT NULL,
  is_preset boolean DEFAULT true,               -- renombrado: evitar ñ en nombre de columna
  generada_por_ia boolean DEFAULT false,
  es_favorita boolean DEFAULT false,
  activa boolean DEFAULT true,
  veces_usada integer DEFAULT 0,
  created_at timestamp DEFAULT now()
)

registros_manifestacion (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid references profiles NOT NULL,
  afirmacion_id uuid references afirmaciones NOT NULL,
  fecha date NOT NULL,
  created_at timestamp DEFAULT now()
)

-- Maestro
maestro_conversaciones (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid references profiles NOT NULL,
  startup_id uuid references startups,
  resumen text,
  decisiones_importantes text[],
  consejos_dados text[],
  habilidades_adquiridas text[],
  afirmaciones_favoritas text[],
  created_at timestamp DEFAULT now()
)

-- Historial de mensajes del Maestro (chat individual)
maestro_mensajes (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid references profiles NOT NULL,
  startup_id uuid references startups,
  role text NOT NULL,                           -- user | assistant
  content text NOT NULL,
  modulo text,                                  -- contexto desde donde se envió
  created_at timestamp DEFAULT now()
)
-- Los últimos 5 mensajes por sesión se usan como contexto para el Maestro.
-- maestro_conversaciones guarda solo el resumen post-sesión.

-- Tipos de cambio (cache — una sola fila, siempre upsert)
exchange_rates (
  id integer PRIMARY KEY DEFAULT 1,            -- id fijo = 1, garantiza fila única
  base text DEFAULT 'USD',
  rates jsonb NOT NULL,
  updated_at timestamp DEFAULT now()
)
-- UPSERT siempre con: ON CONFLICT (id) DO UPDATE SET rates = EXCLUDED.rates, updated_at = now()
-- RLS especial: lectura pública (anon), escritura solo service_role via Edge Function
```

### RLS en todas las tablas — sin excepción
```sql
-- Política estándar (todas las tablas con user_id)
ALTER TABLE nombre_tabla ENABLE ROW LEVEL SECURITY;
CREATE POLICY "solo_datos_propios" ON nombre_tabla
FOR ALL USING (auth.uid() = user_id);

-- Política especial para exchange_rates (no tiene user_id)
ALTER TABLE exchange_rates ENABLE ROW LEVEL SECURITY;
CREATE POLICY "lectura_publica_exchange_rates" ON exchange_rates
FOR SELECT USING (true);
-- Escritura solo desde Edge Function con service_role key (nunca desde el frontend)
```

---

## 16. PÁGINAS LEGALES

Rutas públicas. Links en footer de login/registro y en Ajustes. En español e inglés.

### Privacy Policy — contenido obligatorio
- Qué datos se recopilan (incluyendo afirmaciones y cursos)
- Cómo se usan: personalización, IA, proyecciones
- Terceros: Supabase, Anthropic (contexto mínimo para IA), ExchangeRate-API
- No se venden datos
- Retención y eliminación
- Derechos del usuario
- Seguridad: HTTPS, encriptación, RLS
- Contacto y fecha de actualización

### Terms and Conditions — contenido obligatorio
- Aceptación al registrarse
- Descripción: plataforma de gestión con IA orientativa — no somos asesores financieros, legales ni contables. Las afirmaciones de Manifestación son herramientas de mentalidad, no garantías de resultados.
- Uso aceptable
- Suscripciones: cobro mensual, créditos no acumulables, no reembolsos parciales, cancelación libre
- Limitación de responsabilidad
- Propiedad intelectual
- Modificaciones con 30 días de aviso
- Contacto y fecha de actualización

---

## 17. MODELO DE NEGOCIO

| Plan | Precio | Startups | Maestro IA | Créditos IA | Equipo | Capacitación | Manifestación |
|---|---|---|---|---|---|---|---|
| **Free** | $0/mes | 1 | No | 20/mes | No | Básica (5 cursos) | Sí (biblioteca prediseñada) |
| **Pro** | $19/mes | hasta 3 | Sí | 500/mes | Sí | Ilimitada + sugerencias IA | Sí + afirmaciones IA |
| **CEO** | $39/mes | Ilimitados | Sí | 2,000/mes | Sí | Ilimitada + análisis ROI | Sí + afirmaciones IA personalizadas |

---

## 18. ROADMAP DE DESARROLLO

### V1 — MVP completo
- [ ] Auth con Supabase
- [ ] Onboarding con entrevista del Maestro
- [ ] CEO Dashboard con widget de manifestación
- [ ] 7 módulos de startup
- [ ] Módulo global de Capacitación
- [ ] Módulo global de Manifestación con biblioteca prediseñada
- [ ] Maestro IA con Edge Functions
- [ ] Mobile-friendly completo
- [ ] Streak de tareas + racha de manifestación
- [ ] i18n español + inglés
- [ ] Multicurrency con dinero.js
- [ ] Detección de país y timezone
- [ ] Límite de créditos IA
- [ ] Seguridad completa
- [ ] Privacy Policy y Terms and Conditions

### V2 — Integraciones
- [ ] Publicación en redes sociales (Meta API, LinkedIn API)
- [ ] Analíticas automáticas de redes
- [ ] Notificaciones push web (incluye recordatorio de manifestación matutina)
- [ ] Reportes exportables PDF
- [ ] Maestro proactivo avanzado
- [ ] Afirmaciones de audio (text-to-speech)

### V3 — App móvil
- [ ] React Native / Expo
- [ ] Notificaciones push nativas (recordatorio de manifestación matutina)
- [ ] Widget de afirmación del día en pantalla de inicio del teléfono
- [ ] Modo offline para afirmaciones

---

## 19. ORDEN DE CONSTRUCCIÓN RECOMENDADO

```
1.  Setup inicial — Vite + React + TypeScript + Tailwind + React Router
2.  i18n — react-i18next con es.json y en.json
3.  Supabase — conexión, migraciones, RLS en TODAS las tablas
4.  Edge Functions base — maestro-chat, verify-credits, exchange-rates,
                          generate-affirmation, suggest-courses
5.  Auth — login, registro, recuperar contraseña
6.  Detección automática — país, timezone, idioma, moneda
7.  Layout base — Sidebar colapsable + estructura de páginas
8.  Shared components (ui/) — todos los componentes reutilizables
9.  Onboarding — entrevista del Maestro via Edge Function
10. CEO Dashboard — con widget de manifestación y resumen de cursos
11. Maestro IA — chat flotante con contexto y límite de créditos
12. Goals & Roadmap
13. Tareas del día — con generación automática via Edge Function
14. Finanzas — con multicurrency
15. CRM
16. Inventario
17. Marketing
18. Equipo
19. Capacitación — módulo global con sugerencias IA
20. Manifestación — módulo global con biblioteca y afirmaciones IA
21. Páginas legales — Privacy Policy y Terms
22. Polish — mobile responsivo completo, toasts, estados vacíos, loading states
23. Checklist de seguridad completo antes de deploy
```

---

## 20. RUTAS DE LA APLICACIÓN

```
# Públicas (sin autenticación)
/login
/registro
/recuperar-contrasena
/privacidad
/terminos

# Onboarding (solo usuarios nuevos)
/onboarding

# App principal (requieren auth + onboarding completado)
/                          → redirect a /dashboard
/dashboard                 → CEO Dashboard global

# Módulos por startup (el startup activo se maneja con StartupSwitcher en sidebar)
/startup/:startupId/goals
/startup/:startupId/tasks
/startup/:startupId/finance
/startup/:startupId/crm
/startup/:startupId/inventory
/startup/:startupId/marketing
/startup/:startupId/team

# Módulos globales (pertenecen al usuario, no a un startup)
/capacitacion
/manifestacion
/manifestacion/diaria      → pantalla limpia de afirmación (layout especial, sin sidebar)

# Configuración
/ajustes
```

### Comportamiento del StartupSwitcher
- El startup activo se persiste en `useStartupStore` (Zustand)
- Al cambiar startup, se actualiza la URL al módulo equivalente del nuevo startup
- La URL siempre refleja el startup activo: `/startup/:startupId/...`
- Si el usuario solo tiene un startup, el switcher se oculta

---

## 21. CRON JOB — RESET DE CRÉDITOS IA

Configurar en Supabase via `pg_cron` (disponible en todos los planes de Supabase):

```sql
-- En 014_cron_reset_credits.sql
SELECT cron.schedule(
  'reset-creditos-ia-mensual',
  '0 0 1 * *',   -- día 1 de cada mes a medianoche UTC
  $$
    UPDATE profiles
    SET creditos_ia_usados = 0,
        creditos_ia_reset_fecha = date_trunc('month', now()) + interval '1 month'
    WHERE creditos_ia_usados > 0;
  $$
);
```

Las llamadas automáticas del sistema (tareas del día, alertas, sugerencias) NO afectan `creditos_ia_usados`.
Solo las interacciones directas del usuario con el chat del Maestro descuentan crédito.

---

## 22. NOTAS CRÍTICAS PARA CLAUDE CODE

### Seguridad — NUNCA ignorar
- **API key de Anthropic NUNCA en el frontend** — solo en Supabase Secrets via Edge Functions
- **RLS en todas las tablas** — verificar antes de cada deploy
- **Validar inputs siempre en servidor**, nunca solo en cliente
- **Rate limiting en todas las Edge Functions** sin excepción
- **Variables VITE_ solo para claves públicas** de Supabase

### Arquitectura
- `Page.tsx` es solo orquestador — sin lógica pesada ni JSX extenso
- Cada componente hace una sola cosa
- Toda la lógica de datos en hooks
- Toda comunicación con Supabase en hooks, nunca en componentes
- System prompt del Maestro siempre dinámico con datos reales
- Capacitación y Manifestación son módulos globales del usuario, no de un startup específico

### Manifestación — notas especiales de diseño
- La pantalla de afirmación diaria es la única excepción al layout estándar
- Pantalla limpia, sidebar oculto, solo la afirmación en tipografía grande Fraunces
- El prompt diario es suave y opcional — nunca forzado ni bloqueante
- Las afirmaciones prediseñadas deben insertarse via SQL seed en `011_manifestacion.sql` (una fila por afirmación con `is_preset = true`, `texto` en español, `texto_en` en inglés)

### Capacitación — notas especiales
- El costo de cada curso se registra automáticamente como gasto en Finanzas
- Las tareas de estudio generadas tienen tipo "📚 Estudio" para diferenciarlas
- El análisis de ROI de cursos es aproximado y motivacional, no financiero estricto

### Diseño
- `border-radius: 0` en todo — sin excepciones (excepto la pantalla de afirmación que puede tener más libertad)
- Sin sombras, sin gradientes, colores planos
- Mobile-first siempre
- Fuentes: Fraunces + DM Sans + JetBrains Mono desde Google Fonts
- Iconos: Phosphor Icons línea fina

### i18n y Currency
- Nunca texto hardcodeado — siempre `t('clave')`
- Afirmaciones prediseñadas tienen versión en es y en en la base de datos
- Montos en USD internamente, mostrados en moneda del usuario con dinero.js

### Variables de entorno
```
# Frontend (.env) — SOLO claves públicas
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=

# Supabase Secrets — NUNCA en el frontend
ANTHROPIC_API_KEY=
EXCHANGE_RATE_API_KEY=
```

---

*Documento final del proyecto Fólio — versión 4.0*
*9 módulos definidos: 7 de startup + 2 globales (Capacitación y Manifestación)*
*Todos los módulos, funciones, seguridad, i18n, multicurrency, timezone y páginas legales aprobados.*
*Comenzar siempre por la sección 19: Orden de construcción recomendado.*
*Leer la sección 3 (Seguridad) y sección 15 (Base de datos) completas antes de escribir cualquier línea de código.*
*Ver sección 20 para rutas y sección 21 para cron job de créditos.*
