import { useEffect, useRef, useState } from 'react'
import './App.css'

// ── Icons ──────────────────────────────────────────────────────────────────

function IconSpark(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false" {...props}>
      <path d="M12 2l1.3 5.2L18 8.5l-4.7 1.3L12 15l-1.3-5.2L6 8.5l4.7-1.3L12 2Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M20 13l.8 3.1L24 17l-3.2.9L20 21l-.8-3.1L16 17l3.2-.9L20 13Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" transform="translate(-2 0)" opacity="0.6" />
    </svg>
  )
}

function IconClock(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false" {...props}>
      <path d="M12 22a10 10 0 1 0-10-10 10 10 0 0 0 10 10Z" stroke="currentColor" strokeWidth="1.6" />
      <path d="M12 6v6l4 2" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function IconHeadset(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false" {...props}>
      <path d="M4.5 12a7.5 7.5 0 0 1 15 0v6a2 2 0 0 1-2 2H16" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M4.5 12v5a2 2 0 0 0 2 2h1.5v-7H6.5a2 2 0 0 0-2 2Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M19.5 12v5a2 2 0 0 1-2 2H16v-7h1.5a2 2 0 0 1 2 2Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
    </svg>
  )
}

function IconMoon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false" {...props}>
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79Z" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function IconSun(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false" {...props}>
      <circle cx="12" cy="12" r="5" stroke="currentColor" strokeWidth="1.6" />
      <path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  )
}

function IconSend(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false" {...props}>
      <path d="M22 2L11 13" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M22 2L15 22l-4-9-9-4 20-7Z" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

// ── Toast system ───────────────────────────────────────────────────────────

function ToastContainer({ toasts, onRemove }) {
  return (
    <div className="toastContainer" aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} className={`toast toast--${t.type}`}>
          <span>{t.message}</span>
          <button className="toastClose" onClick={() => onRemove(t.id)} aria-label="Cerrar">×</button>
        </div>
      ))}
    </div>
  )
}

function useToasts() {
  const [toasts, setToasts] = useState([])
  const timers = useRef({})

  const remove = (id) => {
    clearTimeout(timers.current[id])
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }

  const add = (message, type = 'info') => {
    const id = Date.now()
    setToasts((prev) => [...prev, { id, message, type }])
    timers.current[id] = setTimeout(() => remove(id), 4000)
  }

  return { toasts, add, remove }
}

// ── Bot response logic ─────────────────────────────────────────────────────

const INITIAL_MESSAGES = [
  { id: 1, from: 'user', text: 'Hola, quiero devolver mi pedido #A-19422.' },
  { id: 2, from: 'bot', text: 'Claro. Te ayudo con la devolución. El pedido está dentro de la ventana de 30 días. ¿Deseas generar la etiqueta de envío ahora?' },
  { id: 3, from: 'user', text: 'Sí, por favor.' },
  { id: 4, from: 'bot', text: 'Listo. Te acabo de enviar el PDF de devolución a tu correo y activé el seguimiento.' },
]

function getBotResponse(text) {
  const t = text.toLowerCase()
  if (/devolu|devolver|retorn|return/.test(t))
    return 'Claro. Para gestionar una devolución necesito el número de pedido. El plazo estándar es de 30 días desde la recepción. ¿Tienes el número a mano?'
  if (/pedido|orden|envío|envio|ship|track|seguimiento|where/.test(t))
    return 'Puedo verificar tu pedido ahora mismo. Por favor, indícame el número de referencia (formato #A-XXXXX) y te doy el estado actualizado.'
  if (/pago|factur|cobr|cargo|tarjet|payment|charge/.test(t))
    return 'Para dudas sobre pagos y facturación puedo revisar tus transacciones. ¿El cargo es reciente o de una compra anterior?'
  if (/cancel|baja|suscri/.test(t))
    return 'Puedo gestionar la cancelación. ¿Se trata de un pedido concreto o de una suscripción? Dame un momento para revisarlo.'
  if (/precio|costo|coste|cuanto|price|plan/.test(t))
    return 'Tenemos planes desde 29€/mes. El plan Pro incluye canales ilimitados, analítica avanzada y soporte prioritario. ¿Quieres que te envíe la comparativa completa?'
  if (/hola|buenos|hi |hello|help|ayuda|buenas/.test(t))
    return '¡Hola! Soy el asistente de SupportAI. Puedo ayudarte con pedidos, devoluciones, pagos y más. ¿En qué te puedo ayudar?'
  if (/gracias|thank/.test(t))
    return '¡De nada! Si necesitas algo más, aquí estaré. ¿Hay algo en lo que pueda seguir ayudándote?'
  return 'Entendido. Déjame revisar esto para darte la mejor respuesta posible. ¿Puedes darme algún detalle más?'
}

// ── Integrations config ────────────────────────────────────────────────────

const INTEGRATIONS_INIT = {
  whatsapp:  { label: 'WhatsApp',  abbr: 'WA', color: '#25d366', enabled: true,  status: 'connected' },
  slack:     { label: 'Slack',     abbr: 'SL', color: '#4a154b', enabled: true,  status: 'connected' },
  email:     { label: 'Email',     abbr: 'EM', color: '#4f46e5', enabled: true,  status: 'connected' },
  shopify:   { label: 'Shopify',   abbr: 'SH', color: '#96bf48', enabled: true,  status: 'connected' },
  zendesk:   { label: 'Zendesk',   abbr: 'ZD', color: '#03363d', enabled: false, status: 'disconnected' },
  telegram:  { label: 'Telegram',  abbr: 'TG', color: '#0088cc', enabled: false, status: 'disconnected' },
  instagram: { label: 'Instagram', abbr: 'IG', color: '#e1306c', enabled: false, status: 'disconnected' },
  hubspot:   { label: 'HubSpot',   abbr: 'HS', color: '#ff7a59', enabled: false, status: 'disconnected' },
}

const SNIPPET = `<!-- SupportAI Widget -->
<script>
  window.SupportAIConfig = {
    botId: "bot_demo_a1b2c3d4",
    primaryColor: "#4f46e5",
    position: "bottom-right",
    language: "es"
  };
</script>
<script src="https://cdn.supportai.io/widget/v1.js" async></script>`

// ── Dashboard ──────────────────────────────────────────────────────────────

function ProductDashboard({ user, onLogout, darkMode, onToggleDark, addToast }) {
  const [activeSection, setActiveSection] = useState('overview')

  // Interactive chat state
  const [chatMessages, setChatMessages] = useState(INITIAL_MESSAGES)
  const [chatInput, setChatInput] = useState('')
  const [isBotTyping, setIsBotTyping] = useState(false)
  const chatEndRef = useRef(null)

  // Integrations state
  const [integrations, setIntegrations] = useState(INTEGRATIONS_INIT)

  // Install copy state
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [chatMessages, isBotTyping])

  const handleChatSend = () => {
    const text = chatInput.trim()
    if (!text) return
    const userMsg = { id: Date.now(), from: 'user', text }
    setChatMessages((prev) => [...prev, userMsg])
    setChatInput('')
    setIsBotTyping(true)
    setTimeout(() => {
      setIsBotTyping(false)
      setChatMessages((prev) => [
        ...prev,
        { id: Date.now() + 1, from: 'bot', text: getBotResponse(text) },
      ])
    }, 900 + Math.random() * 600)
  }

  const handleChatKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleChatSend()
    }
  }

  const toggleIntegration = (key) => {
    setIntegrations((prev) => {
      const current = prev[key]
      const next = !current.enabled
      addToast(
        next
          ? `${current.label} conectado correctamente`
          : `${current.label} desconectado`,
        next ? 'success' : 'info',
      )
      return {
        ...prev,
        [key]: { ...current, enabled: next, status: next ? 'connected' : 'disconnected' },
      }
    })
  }

  const handleCopy = () => {
    navigator.clipboard.writeText(SNIPPET).then(() => {
      setCopied(true)
      addToast('Snippet copiado al portapapeles', 'success')
      setTimeout(() => setCopied(false), 2000)
    })
  }

  const menuItems = [
    { id: 'overview',       label: 'Overview' },
    { id: 'conversations',  label: 'Conversations' },
    { id: 'knowledge-base', label: 'Knowledge Base' },
    { id: 'automations',    label: 'Automations' },
    { id: 'analytics',      label: 'Analytics' },
    { id: 'integrations',   label: 'Integrations' },
    { id: 'install',        label: 'Install' },
    { id: 'status',         label: 'System Status' },
    { id: 'settings',       label: 'Settings' },
  ]

  // ── Section renderers ────────────────────────────────────────────────────

  const renderOverview = () => (
    <>
      <section className="dashboardKpis">
        <article className="kpiCard">
          <p className="kpiLabel">Conversaciones hoy</p>
          <p className="kpiValue">1,248</p>
          <p className="kpiTrend">+18.4% vs ayer</p>
        </article>
        <article className="kpiCard">
          <p className="kpiLabel">Resolución automática</p>
          <p className="kpiValue">78%</p>
          <p className="kpiTrend">Objetivo 75%</p>
        </article>
        <article className="kpiCard">
          <p className="kpiLabel">Tiempo medio de respuesta</p>
          <p className="kpiValue">4.2s</p>
          <p className="kpiTrend">-1.1s esta semana</p>
        </article>
        <article className="kpiCard">
          <p className="kpiLabel">Satisfacción (CSAT)</p>
          <p className="kpiValue">4.7/5</p>
          <p className="kpiTrend">412 valoraciones</p>
        </article>
      </section>

      <section className="dashboardGrid">
        {/* Interactive chat */}
        <article className="dashboardPanel chatPreviewPanel">
          <div className="panelHead">
            <h2 className="panelTitle">Prueba el chatbot</h2>
            <span className="statusBadge">Online</span>
          </div>
          <div className="chatPreviewBody">
            {chatMessages.map((msg) => (
              <div key={msg.id} className={`bubble ${msg.from === 'user' ? 'bubbleUser' : 'bubbleBot'}`}>
                {msg.text}
              </div>
            ))}
            {isBotTyping && (
              <div className="bubble bubbleBot typingBubble">
                <span className="typingDot" />
                <span className="typingDot" />
                <span className="typingDot" />
              </div>
            )}
            <div ref={chatEndRef} />
          </div>
          <div className="chatInputRow">
            <input
              className="chatInput"
              type="text"
              placeholder="Escribe un mensaje..."
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              onKeyDown={handleChatKey}
            />
            <button className="chatSendBtn" onClick={handleChatSend} aria-label="Enviar">
              <IconSend className="icon" />
            </button>
          </div>
        </article>

        <article className="dashboardPanel">
          <div className="panelHead"><h2 className="panelTitle">Intents principales</h2></div>
          <div className="intentRows">
            {[['Estado de pedido','38%'],['Devoluciones','22%'],['Soporte de pago','16%'],['Facturación','11%'],['Otros','13%']].map(([label,val]) => (
              <div className="intentRow" key={label}>
                <span>{label}</span>
                <span className="intentValue">{val}</span>
              </div>
            ))}
          </div>
        </article>

        <article className="dashboardPanel">
          <div className="panelHead"><h2 className="panelTitle">Fuentes entrenadas</h2></div>
          <div className="sourceList">
            <div className="sourceItem"><p>Centro de ayuda</p><span>128 artículos</span></div>
            <div className="sourceItem"><p>FAQs ecommerce</p><span>42 respuestas</span></div>
            <div className="sourceItem"><p>Políticas internas</p><span>11 documentos</span></div>
          </div>
        </article>

        <article className="dashboardPanel">
          <div className="panelHead"><h2 className="panelTitle">Automatizaciones</h2></div>
          <div className="automationList">
            <div className="automationItem">
              <span>Escalar a humano si confianza {'<'} 0.60</span>
              <span className="statusBadge">Activa</span>
            </div>
            <div className="automationItem">
              <span>Crear ticket VIP automáticamente</span>
              <span className="statusBadge">Activa</span>
            </div>
            <div className="automationItem">
              <span>Enviar resumen diario por email</span>
              <span className="statusBadge statusMuted">Programada</span>
            </div>
          </div>
        </article>
      </section>
    </>
  )

  const renderConversations = () => (
    <section className="dashboardStack">
      <article className="dashboardPanel">
        <div className="panelHead">
          <h2 className="panelTitle">Bandeja de conversaciones</h2>
          <button className="secondaryButton">Nuevo filtro</button>
        </div>
        <div className="tableLike">
          <div className="tableRow tableHeader">
            <span>Cliente</span><span>Canal</span><span>Intención</span><span>Estado</span><span>Último mensaje</span>
          </div>
          {[
            ['Laura P.','Web chat','Devolución','open','Abierta','hace 2 min'],
            ['Marcos G.','WhatsApp','Estado de envío','resolved','Resuelta','hace 11 min'],
            ['Ana C.','Email','Facturación','pending','En revisión','hace 19 min'],
          ].map(([name,channel,intent,dot,label,time]) => (
            <div className="tableRow" key={name}>
              <span>{name}</span><span>{channel}</span><span>{intent}</span>
              <span className={`statusDot ${dot}`}>{label}</span><span>{time}</span>
            </div>
          ))}
        </div>
      </article>
    </section>
  )

  const renderKnowledgeBase = () => (
    <section className="dashboardStack">
      <article className="dashboardPanel">
        <div className="panelHead">
          <h2 className="panelTitle">Knowledge Base</h2>
          <button className="primaryButton" onClick={() => addToast('Función disponible próximamente', 'info')}>Subir documento</button>
        </div>
        <div className="sourceList">
          <div className="sourceItem"><p>Guía de devoluciones 2026.pdf</p><span>Actualizado hace 1 día</span></div>
          <div className="sourceItem"><p>FAQ Checkout y pagos.md</p><span>Actualizado hace 4 días</span></div>
          <div className="sourceItem"><p>Política de envíos internacional.docx</p><span>Actualizado hace 1 semana</span></div>
        </div>
      </article>
    </section>
  )

  const renderAutomations = () => (
    <section className="dashboardStack">
      <article className="dashboardPanel">
        <div className="panelHead">
          <h2 className="panelTitle">Flujos de automatización</h2>
          <button className="primaryButton" onClick={() => addToast('Función disponible próximamente', 'info')}>Nueva regla</button>
        </div>
        <div className="automationList">
          <div className="automationItem"><span>Si intención = reembolso {'->'} pedir número de pedido</span><span className="statusBadge">Activa</span></div>
          <div className="automationItem"><span>Si cliente VIP {'->'} prioridad alta y agente senior</span><span className="statusBadge">Activa</span></div>
          <div className="automationItem"><span>Sin respuesta 5 min {'->'} enviar recordatorio</span><span className="statusBadge statusMuted">Borrador</span></div>
        </div>
      </article>
    </section>
  )

  const renderAnalytics = () => (
    <section className="dashboardStack">
      <article className="dashboardPanel">
        <div className="panelHead">
          <h2 className="panelTitle">Analítica de rendimiento</h2>
          <span className="statusBadge">Últimos 30 días</span>
        </div>
        <div className="chartMock">
          {[42,58,63,74,68,81,76].map((h,i) => (
            <div key={i} className="chartBar" style={{ height: `${h}%` }} />
          ))}
        </div>
        <p className="panelMuted">Tendencia de conversaciones resueltas por el bot.</p>
      </article>
    </section>
  )

  // ── NEW: Integrations ────────────────────────────────────────────────────

  const renderIntegrations = () => (
    <section className="dashboardStack">
      <article className="dashboardPanel">
        <div className="panelHead">
          <h2 className="panelTitle">Canales e integraciones</h2>
          <span className="statusBadge">
            {Object.values(integrations).filter((i) => i.enabled).length} activas
          </span>
        </div>
        <div className="integrationsGrid">
          {Object.entries(integrations).map(([key, cfg]) => (
            <div className={`integrationCard ${cfg.enabled ? 'integrationCardActive' : ''}`} key={key}>
              <div className="integrationCardTop">
                <div className="integrationBadge" style={{ background: cfg.color }}>
                  {cfg.abbr}
                </div>
                <label className="toggle" aria-label={`Activar ${cfg.label}`}>
                  <input
                    type="checkbox"
                    checked={cfg.enabled}
                    onChange={() => toggleIntegration(key)}
                  />
                  <span className="toggleTrack"><span className="toggleThumb" /></span>
                </label>
              </div>
              <p className="integrationLabel">{cfg.label}</p>
              <p className={`integrationStatus ${cfg.enabled ? 'integrationStatusOn' : 'integrationStatusOff'}`}>
                {cfg.enabled ? 'Conectado' : 'Desconectado'}
              </p>
            </div>
          ))}
        </div>
      </article>

      <article className="dashboardPanel">
        <div className="panelHead"><h2 className="panelTitle">Webhooks</h2></div>
        <div className="sourceList">
          <div className="sourceItem">
            <p>Nuevo ticket creado</p>
            <span>https://mi-backend.com/hook/ticket</span>
          </div>
          <div className="sourceItem">
            <p>Escalado a agente</p>
            <span>https://mi-backend.com/hook/escalate</span>
          </div>
        </div>
      </article>
    </section>
  )

  // ── NEW: Install ─────────────────────────────────────────────────────────

  const renderInstall = () => (
    <section className="dashboardStack">
      <article className="dashboardPanel">
        <div className="panelHead">
          <h2 className="panelTitle">Instala el widget en tu web</h2>
          <span className="statusBadge">1 línea de código</span>
        </div>
        <p className="panelMuted" style={{ marginBottom: 12 }}>
          Copia el siguiente snippet y pégalo justo antes del cierre de la etiqueta <code>&lt;/body&gt;</code> en tu sitio web.
        </p>
        <div className="codeBlock">
          <pre className="codeContent">{SNIPPET}</pre>
          <button className={`copyBtn ${copied ? 'copyBtnDone' : ''}`} onClick={handleCopy}>
            {copied ? 'Copiado' : 'Copiar'}
          </button>
        </div>
      </article>

      <div className="installGrid">
        <article className="dashboardPanel">
          <div className="panelHead"><h2 className="panelTitle">Configuración del widget</h2></div>
          <div className="settingsGrid">
            <label className="settingField">
              <span>Posición</span>
              <select defaultValue="bottom-right">
                <option value="bottom-right">Inferior derecha</option>
                <option value="bottom-left">Inferior izquierda</option>
              </select>
            </label>
            <label className="settingField">
              <span>Color principal</span>
              <select defaultValue="#4f46e5">
                <option value="#4f46e5">Indigo</option>
                <option value="#0ea5e9">Azul</option>
                <option value="#10b981">Verde</option>
              </select>
            </label>
            <label className="settingField">
              <span>Texto del botón</span>
              <input defaultValue="¿Necesitas ayuda?" />
            </label>
            <label className="settingField">
              <span>Delay de aparición (segundos)</span>
              <input type="number" defaultValue={3} min={0} max={30} />
            </label>
          </div>
        </article>

        <article className="dashboardPanel">
          <div className="panelHead"><h2 className="panelTitle">Vista previa del widget</h2></div>
          <div className="widgetPreviewArea">
            <div className="widgetPreviewBubble">
              <span className="widgetPreviewDot" />
              ¿Necesitas ayuda?
            </div>
            <p className="panelMuted" style={{ textAlign: 'center', marginTop: 10, fontSize: 13 }}>
              Aspecto real del botón en tu web
            </p>
          </div>
        </article>
      </div>

      <article className="dashboardPanel">
        <div className="panelHead"><h2 className="panelTitle">Plataformas compatibles</h2></div>
        <div className="platformList">
          {['WordPress','Shopify','Webflow','React','Vue','Next.js','HTML estático'].map((p) => (
            <span className="platformPill" key={p}>{p}</span>
          ))}
        </div>
      </article>
    </section>
  )

  // ── NEW: System Status ───────────────────────────────────────────────────

  const renderStatus = () => (
    <section className="dashboardStack">
      <div className="statusHeader">
        <div className="statusHeaderText">
          <h2 className="panelTitle">Todos los sistemas operativos</h2>
          <p className="panelMuted">Última comprobación: hace 2 minutos</p>
        </div>
        <div className="uptimeGlobalBadge">99.9% uptime</div>
      </div>

      <article className="dashboardPanel">
        <div className="panelHead"><h2 className="panelTitle">Servicios</h2></div>
        <div className="serviceList">
          {[
            { name: 'API principal',          latency: '42ms',  uptime: '99.98%', ok: true  },
            { name: 'Motor de NLP',           latency: '380ms', uptime: '99.91%', ok: true  },
            { name: 'Base de datos (CouchDB)',latency: '8ms',   uptime: '100%',   ok: true  },
            { name: 'Widget CDN',             latency: '12ms',  uptime: '99.99%', ok: true  },
            { name: 'Webhook dispatcher',     latency: '–',     uptime: '98.4%',  ok: false },
          ].map((s) => (
            <div className="serviceRow" key={s.name}>
              <div className="serviceRowLeft">
                <span className={`serviceDot ${s.ok ? 'serviceDotOk' : 'serviceDotWarn'}`} />
                <span className="serviceName">{s.name}</span>
              </div>
              <div className="serviceRowRight">
                <span className="serviceLatency">{s.latency}</span>
                <span className={`serviceUptime ${s.ok ? '' : 'serviceUptimeWarn'}`}>{s.uptime}</span>
                <span className={`statusBadge ${s.ok ? '' : 'statusMuted'}`}>{s.ok ? 'Operativo' : 'Degradado'}</span>
              </div>
            </div>
          ))}
        </div>
      </article>

      <div className="statusMetricsGrid">
        <article className="dashboardPanel">
          <p className="kpiLabel">Mensajes procesados hoy</p>
          <p className="kpiValue">48,291</p>
          <p className="kpiTrend">+6.2% vs ayer</p>
        </article>
        <article className="dashboardPanel">
          <p className="kpiLabel">Latencia media (p95)</p>
          <p className="kpiValue">380ms</p>
          <p className="kpiTrend">dentro del objetivo</p>
        </article>
        <article className="dashboardPanel">
          <p className="kpiLabel">Errores (últimas 24h)</p>
          <p className="kpiValue">3</p>
          <p className="kpiTrend" style={{ color: 'var(--muted)' }}>0.006% error rate</p>
        </article>
        <article className="dashboardPanel">
          <p className="kpiLabel">Última sync KB</p>
          <p className="kpiValue" style={{ fontSize: 22 }}>hace 2h</p>
          <p className="kpiTrend">próxima en 4h</p>
        </article>
      </div>

      <article className="dashboardPanel">
        <div className="panelHead">
          <h2 className="panelTitle">Historial de incidencias</h2>
          <span className="statusBadge">Últimos 30 días</span>
        </div>
        <div className="incidentList">
          <div className="incidentRow">
            <span className="incidentDate">12 May 2026</span>
            <span className="incidentDesc">Latencia elevada en webhook dispatcher — resuelto en 18 min</span>
            <span className="statusBadge statusMuted">Resuelto</span>
          </div>
          <div className="incidentRow">
            <span className="incidentDate">03 May 2026</span>
            <span className="incidentDesc">Mantenimiento programado — CDN actualizado a v2.4</span>
            <span className="statusBadge statusMuted">Mantenimiento</span>
          </div>
        </div>
        <p className="panelMuted" style={{ marginTop: 12 }}>Sin incidencias mayores en los últimos 30 días.</p>
      </article>
    </section>
  )

  const renderSettings = () => (
    <section className="dashboardStack">
      <article className="dashboardPanel">
        <div className="panelHead">
          <h2 className="panelTitle">Configuración del asistente</h2>
          <button className="primaryButton" onClick={() => addToast('Cambios guardados correctamente', 'success')}>Guardar cambios</button>
        </div>
        <div className="settingsGrid">
          <label className="settingField">
            <span>Nombre del bot</span>
            <input defaultValue="SupportAI Assistant" />
          </label>
          <label className="settingField">
            <span>Tono de respuesta</span>
            <select defaultValue="proactivo">
              <option value="proactivo">Proactivo</option>
              <option value="formal">Formal</option>
              <option value="cercano">Cercano</option>
            </select>
          </label>
          <label className="settingField">
            <span>Idioma principal</span>
            <select defaultValue="es">
              <option value="es">Español</option>
              <option value="en">English</option>
            </select>
          </label>
          <label className="settingField">
            <span>Mensaje de bienvenida</span>
            <textarea defaultValue="Hola, soy tu asistente virtual. ¿En qué te ayudo hoy?" />
          </label>
        </div>
      </article>
    </section>
  )

  const sectionTitleMap = {
    overview:       'Chatbot personalizado de IA',
    conversations:  'Centro de conversaciones',
    'knowledge-base': 'Gestión de conocimiento',
    automations:    'Automatizaciones del bot',
    analytics:      'Analytics y métricas',
    integrations:   'Integraciones y canales',
    install:        'Instalación del widget',
    status:         'Estado del sistema',
    settings:       'Ajustes del chatbot',
  }

  const renderSection = () => {
    switch (activeSection) {
      case 'conversations':  return renderConversations()
      case 'knowledge-base': return renderKnowledgeBase()
      case 'automations':    return renderAutomations()
      case 'analytics':      return renderAnalytics()
      case 'integrations':   return renderIntegrations()
      case 'install':        return renderInstall()
      case 'status':         return renderStatus()
      case 'settings':       return renderSettings()
      default:               return renderOverview()
    }
  }

  return (
    <div className="dashboardPage">
      <aside className="dashboardSidebar">
        <div className="dashboardBrand">
          <span className="brandMark" aria-hidden="true" />
          <span className="brandText">SupportAI Studio</span>
        </div>
        <nav className="dashboardMenu" aria-label="Product menu">
          {menuItems.map((item) => (
            <button
              key={item.id}
              className={`dashboardMenuItem ${activeSection === item.id ? 'dashboardMenuItemActive' : ''}`}
              onClick={() => setActiveSection(item.id)}
            >
              {item.label}
            </button>
          ))}
        </nav>
        <div className="dashboardSidebarFoot">
          <p className="dashboardMiniLabel">Workspace</p>
          <p className="dashboardWorkspace">SupportAI Demo</p>
        </div>
      </aside>

      <div className="dashboardMain">
        <header className="dashboardTopbar">
          <div>
            <p className="dashboardMiniLabel">Producto</p>
            <h1 className="dashboardTitle">{sectionTitleMap[activeSection]}</h1>
          </div>
          <div className="dashboardUserActions">
            <button className="iconButton" onClick={onToggleDark} aria-label="Cambiar tema" title="Cambiar tema">
              {darkMode ? <IconSun className="icon" /> : <IconMoon className="icon" />}
            </button>
            <span className="dashboardUserChip">{user.username}</span>
            <button className="secondaryButton" onClick={onLogout}>Cerrar sesión</button>
          </div>
        </header>
        {renderSection()}
      </div>
    </div>
  )
}

// ── App ────────────────────────────────────────────────────────────────────

function App() {
  const [authMode, setAuthMode] = useState('login')
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [authUser, setAuthUser] = useState(null)
  const [sessionLoading, setSessionLoading] = useState(true)

  const [darkMode, setDarkMode] = useState(() => localStorage.getItem('darkMode') === 'true')
  const { toasts, add: addToast, remove: removeToast } = useToasts()

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', darkMode ? 'dark' : 'light')
    localStorage.setItem('darkMode', darkMode)
  }, [darkMode])

  useEffect(() => {
    const token = localStorage.getItem('authToken')
    if (!token) { setSessionLoading(false); return }
    fetch('/api/auth/verify', { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => r.json())
      .then((data) => {
        if (data.ok) setAuthUser(data.user)
        else localStorage.removeItem('authToken')
      })
      .catch(() => localStorage.removeItem('authToken'))
      .finally(() => setSessionLoading(false))
  }, [])

  const toggleDark = () => setDarkMode((d) => !d)
  const scrollToId = (id) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })

  const handleLogin = async (event) => {
    event.preventDefault()
    setIsLoading(true)
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      })
      const data = await response.json()
      if (!response.ok) { addToast(data.error ?? 'No se pudo iniciar sesión', 'error'); return }
      localStorage.setItem('authToken', data.token)
      setAuthUser(data.user)
      setPassword('')
      addToast(`Bienvenido, ${data.user.username}`, 'success')
    } catch {
      addToast('No hay conexión con la API o CouchDB.', 'error')
    } finally {
      setIsLoading(false)
    }
  }

  const handleLogout = () => {
    localStorage.removeItem('authToken')
    setAuthUser(null)
    addToast('Sesión cerrada', 'info')
  }

  const handleRegister = async (event) => {
    event.preventDefault()
    setIsLoading(true)
    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, email, password }),
      })
      const data = await response.json()
      if (!response.ok) { addToast(data.error ?? 'No se pudo crear el usuario', 'error'); return }
      addToast(`Usuario creado: ${data.user.username}`, 'success')
      setAuthMode('login')
      setPassword('')
    } catch {
      addToast('No hay conexión con la API o CouchDB.', 'error')
    } finally {
      setIsLoading(false)
    }
  }

  if (sessionLoading) return <div className="sessionLoader">Cargando...</div>

  if (authUser) {
    return (
      <>
        <ToastContainer toasts={toasts} onRemove={removeToast} />
        <ProductDashboard user={authUser} onLogout={handleLogout} darkMode={darkMode} onToggleDark={toggleDark} addToast={addToast} />
      </>
    )
  }

  return (
    <div className="page">
      <ToastContainer toasts={toasts} onRemove={removeToast} />
      <header className="nav">
        <div className="container navInner">
          <div className="brand" aria-label="Product name">
            <span className="brandMark" aria-hidden="true" />
            <span className="brandText">SupportAI</span>
          </div>
          <nav className="navLinks" aria-label="Primary">
            <button className="linkButton" onClick={() => scrollToId('product')}>Product</button>
            <button className="linkButton" onClick={() => scrollToId('benefits')}>Benefits</button>
            <button className="linkButton" onClick={() => scrollToId('how')}>How it works</button>
          </nav>
          <div className="navCtas">
            <button className="iconButton" onClick={toggleDark} aria-label="Cambiar tema">
              {darkMode ? <IconSun className="icon" /> : <IconMoon className="icon" />}
            </button>
            <button className="secondaryButton" onClick={() => scrollToId('cta')}>Start</button>
          </div>
        </div>
      </header>

      <main>
        <section className="heroSection">
          <div className="container heroGrid">
            <div className="heroCopy">
              <p className="eyebrow">AI Customer Support Chatbot</p>
              <h1 className="heroTitle">Automate Customer Support with AI</h1>
              <p className="heroSubtitle">An intelligent chatbot that resolves repetitive customer issues instantly.</p>
              <div className="heroActions">
                <button className="primaryButton" onClick={() => scrollToId('cta')}>Try the Demo</button>
                <button className="ghostButton" onClick={() => scrollToId('how')}>See how it works</button>
              </div>
              <div className="miniStats" role="list">
                <div className="miniStat" role="listitem"><span className="miniStatKpi">Instant</span><span className="miniStatLabel">answers to FAQs</span></div>
                <div className="miniStat" role="listitem"><span className="miniStatKpi">24/7</span><span className="miniStatLabel">coverage</span></div>
                <div className="miniStat" role="listitem"><span className="miniStatKpi">Human handoff</span><span className="miniStatLabel">when needed</span></div>
              </div>
            </div>
            <div className="heroVisual" aria-label="Product preview">
              <div className="chatCard">
                <div className="chatHeader">
                  <span className="dot dotRed" /><span className="dot dotYellow" /><span className="dot dotGreen" />
                  <span className="chatTitle">Live Chat</span>
                </div>
                <div className="chatBody">
                  <div className="bubble bubbleUser">Where is my order? It says "shipped" but I don't see updates.</div>
                  <div className="bubble bubbleBot">I can help. Share your order number and I'll check status, delays, and the latest carrier scan.</div>
                  <div className="bubble bubbleUser">#A-18452</div>
                  <div className="bubble bubbleBot">Found it. It's in transit and scheduled for delivery tomorrow. If it doesn't arrive by 8pm, I'll escalate to an agent.</div>
                </div>
              </div>
              <div className="glow" aria-hidden="true" />
            </div>
          </div>
        </section>

        <section id="product" className="section">
          <div className="container split">
            <div className="sectionCopy">
              <h2 className="sectionTitle">Product Description</h2>
              <p className="sectionText">SupportAI uses AI and natural language processing (NLP) to automatically answer frequent customer support questions—like order status, shipping delays, returns, and common troubleshooting issues—so your team can focus on complex requests.</p>
              <div className="bullets">
                <div className="bullet"><span className="bulletDot" />Learns from your help center and past tickets</div>
                <div className="bullet"><span className="bulletDot" />Keeps answers consistent with your policies</div>
                <div className="bullet"><span className="bulletDot" />Escalates gracefully when confidence is low</div>
              </div>
            </div>
            <div className="sectionPanel" aria-hidden="true">
              <div className="panelCard">
                <div className="panelRow"><span className="pill">Intent</span><span className="pill pillSoft">Order status</span></div>
                <div className="panelRow"><span className="pill">Entities</span><span className="pill pillSoft">Order #A-18452</span></div>
                <div className="panelRow"><span className="pill">Next step</span><span className="pill pillSoft">Track shipment</span></div>
                <div className="panelDivider" />
                <div className="panelMuted">Respond with status + ETA. Escalate if no scan in 48h.</div>
              </div>
            </div>
          </div>
        </section>

        <section id="benefits" className="section sectionAlt">
          <div className="container">
            <h2 className="sectionTitle center">Main Benefits</h2>
            <p className="sectionLead center">A clean way to ship faster support without adding headcount.</p>
            <div className="cards" role="list">
              <div className="card" role="listitem">
                <div className="cardIcon"><IconSpark className="icon" /></div>
                <h3 className="cardTitle">Reduce support workload</h3>
                <p className="cardText">Deflect repetitive questions and cut ticket volume with accurate automated answers.</p>
              </div>
              <div className="card" role="listitem">
                <div className="cardIcon"><IconClock className="icon" /></div>
                <h3 className="cardTitle">Faster response times</h3>
                <p className="cardText">Resolve common issues in seconds, improving customer satisfaction and retention.</p>
              </div>
              <div className="card" role="listitem">
                <div className="cardIcon"><IconHeadset className="icon" /></div>
                <h3 className="cardTitle">24/7 automated assistance</h3>
                <p className="cardText">Always-on support across time zones—with seamless escalation to a human agent.</p>
              </div>
            </div>
          </div>
        </section>

        <section id="how" className="section">
          <div className="container">
            <h2 className="sectionTitle center">How it Works</h2>
            <div className="steps" role="list">
              <div className="step" role="listitem">
                <div className="stepNum">1</div>
                <div className="stepBody"><h3 className="stepTitle">Customer asks a question</h3><p className="stepText">From chat, email, or an embedded widget on your website.</p></div>
              </div>
              <div className="step" role="listitem">
                <div className="stepNum">2</div>
                <div className="stepBody"><h3 className="stepTitle">AI chatbot analyzes the request</h3><p className="stepText">It detects intent, extracts details, and searches your knowledge base.</p></div>
              </div>
              <div className="step" role="listitem">
                <div className="stepNum">3</div>
                <div className="stepBody"><h3 className="stepTitle">Resolves or escalates to a human agent</h3><p className="stepText">Automated resolution when confident, handoff with context when it's not.</p></div>
              </div>
            </div>
          </div>
        </section>

        <section id="cta" className="ctaSection">
          <div className="container ctaInner">
            <div className="ctaCopy">
              <h2 className="ctaTitle">Conectar con CouchDB</h2>
              <p className="ctaText">Inicia sesión o crea usuarios en tu base `login`.</p>
            </div>
            <div className="ctaActions">
              <div className="authModeSwitch">
                <button type="button" className={`modeButton ${authMode === 'login' ? 'modeButtonActive' : ''}`} onClick={() => setAuthMode('login')}>Iniciar sesión</button>
                <button type="button" className={`modeButton ${authMode === 'register' ? 'modeButtonActive' : ''}`} onClick={() => setAuthMode('register')}>Crear usuario</button>
              </div>
              <form className="loginForm" onSubmit={authMode === 'login' ? handleLogin : handleRegister}>
                <input className="loginInput" type="text" placeholder="Usuario" value={username} onChange={(e) => setUsername(e.target.value)} required />
                {authMode === 'register' && (
                  <input className="loginInput" type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required />
                )}
                <input className="loginInput" type="password" placeholder="Contraseña" value={password} onChange={(e) => setPassword(e.target.value)} required />
                <button className="primaryButton" type="submit" disabled={isLoading}>
                  {isLoading ? 'Conectando...' : authMode === 'login' ? 'Iniciar sesión' : 'Crear usuario'}
                </button>
              </form>
            </div>
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="container footerInner">
          <div className="footerBrand">SupportAI</div>
          <div className="footerNote">© {new Date().getFullYear()} SupportAI. All rights reserved.</div>
        </div>
      </footer>
    </div>
  )
}

export default App
