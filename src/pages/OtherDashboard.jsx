
import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import './OtherDashboard.css'

const DEFAULT_APPLIANCES = [
  { id: 1, name: 'Air Conditioner', watts: 1500, quantity: 2, hours: 6 },
  { id: 2, name: 'LED Lights', watts: 12, quantity: 10, hours: 8 },
  { id: 3, name: 'Computers', watts: 150, quantity: 5, hours: 7 },
]

function loadSaved(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key) || 'null') ?? fallback } catch { return fallback }
}

function OtherDashboard() {
  const navigate = useNavigate()

  const [activeTab, setActiveTab] = useState('Overview')
  const [appliances, setAppliances] = useState(() => loadSaved('ww-other-appliances', DEFAULT_APPLIANCES))

  const [newAppliance, setNewAppliance] = useState({
    name: '',
    watts: '',
    quantity: '1',
    hours: '1'
  })

  const [question, setQuestion] = useState('')
  const [answer, setAnswer] = useState('Hello! Ask me how to save electricity.')
  const [formError, setFormError] = useState('')

  const [tariff, setTariff] = useState(() => {
    const saved = localStorage.getItem('ww-other-tariff')
    return saved === null ? 8 : Math.max(0, Number(saved) || 0)
  })

  useEffect(() => {
    try {
      localStorage.setItem('ww-other-appliances', JSON.stringify(appliances))
      localStorage.setItem('ww-other-tariff', String(tariff))
    } catch {
      console.warn('Browser storage is unavailable; Other dashboard changes will last only for this session.')
    }
  }, [appliances, tariff])

  const dailyUnits = useMemo(() => {
    return appliances.reduce((total, item) => {
      return total + (
        item.watts * item.quantity * item.hours / 1000
      )
    }, 0)
  }, [appliances])

  const monthlyUnits = dailyUnits * 30
  const yearlyUnits = dailyUnits * 365
  const monthlyBill = monthlyUnits * tariff

  const addAppliance = (e) => {
    e.preventDefault()

    const watts = Number(newAppliance.watts)
    const quantity = Number(newAppliance.quantity)
    const hours = Number(newAppliance.hours)

    if (
      !newAppliance.name.trim() ||
      !Number.isFinite(watts) || watts <= 0 ||
      !Number.isInteger(quantity) || quantity <= 0 ||
      !Number.isFinite(hours) || hours <= 0 ||
      hours > 24
    ) {
      setFormError('Enter a name, positive wattage, whole-number quantity, and daily hours from 0.1 to 24.')
      return
    }

    setAppliances((current) => [
      ...current,
      {
        id: Date.now(),
        name: newAppliance.name.trim(),
        watts,
        quantity,
        hours
      }
    ])
    setFormError('')

    setNewAppliance({
      name: '',
      watts: '',
      quantity: '1',
      hours: '1'
    })
  }

  const removeAppliance = (id) => {
    setAppliances((current) => current.filter(item => item.id !== id))
  }

  const exportReport = () => {
    const rows = [
      ['WattWise AI Other Profile Energy Report'],
      ['Daily estimate (kWh)', dailyUnits.toFixed(2)],
      ['Monthly estimate (kWh)', monthlyUnits.toFixed(2)],
      ['Tariff (₹/kWh)', tariff],
      ['Estimated monthly energy cost (₹)', monthlyBill.toFixed(2)],
      [],
      ['Appliance', 'Power (W)', 'Quantity', 'Hours/day', 'Daily kWh'],
      ...appliances.map((item) => [item.name, item.watts, item.quantity, item.hours, (item.watts * item.quantity * item.hours / 1000).toFixed(2)]),
    ]
    const csv = rows.map((row) => row.map((cell) => `"${String(cell ?? '').replaceAll('"', '""')}"`).join(',')).join('\n')
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
    const link = document.createElement('a')
    link.href = url
    link.download = 'wattwise-other-energy-report.csv'
    link.click()
    URL.revokeObjectURL(url)
  }

  const resetDemo = () => {
    localStorage.removeItem('ww-other-appliances')
    localStorage.removeItem('ww-other-tariff')
    setAppliances(DEFAULT_APPLIANCES)
    setTariff(8)
    setFormError('')
  }

  const askAssistant = (e) => {
    e.preventDefault()

    const message = question.toLowerCase()

    if (message.includes('bill') || message.includes('cost')) {
      setAnswer(
        `Your estimated monthly electricity bill is ₹${monthlyBill.toFixed(2)}.`
      )
    } else if (message.includes('unit') || message.includes('usage')) {
      setAnswer(
        `Your estimated daily usage is ${dailyUnits.toFixed(2)} units and monthly usage is ${monthlyUnits.toFixed(2)} units.`
      )
    } else if (message.includes('save') || message.includes('saving')) {
      setAnswer(
        'Use energy-efficient appliances, switch off unused equipment, maintain AC temperature around 24–26°C and use LED lighting.'
      )
    } else if (message.includes('appliance')) {
      setAnswer(
        `You currently have ${appliances.length} appliance types registered. Check their wattage and operating hours regularly.`
      )
    } else {
      setAnswer(
        'Try asking about electricity bills, energy usage, appliances or energy-saving tips.'
      )
    }

    setQuestion('')
  }

  const tabs = [
    'Overview',
    'Appliances',
    'Analytics',
    'Bill Estimator',
    'AI Assistant',
    'Reports & Export',
    'Settings'
  ]

  return (
    <div className="other-dashboard">
      <header className="other-header">
        <div>
          <p className="other-brand">WATTWISE AI</p>
          <h1>Other User Dashboard</h1>
          <p>Manage and understand your energy consumption.</p>
        </div>

        <button
          className="other-back-btn"
          onClick={() => navigate('/profiles')}
        >
          ← Profiles
        </button>
      </header>

      <nav className="other-tabs">
        {tabs.map(tab => (
          <button
            key={tab}
            className={activeTab === tab ? 'other-tab active' : 'other-tab'}
            onClick={() => setActiveTab(tab)}
          >
            {tab}
          </button>
        ))}
      </nav>

      {activeTab === 'Overview' && (
        <section>
          <h2>Energy Overview</h2>

          <div className="other-stats">
            <div className="other-stat-card">
              <span>Daily Consumption</span>
              <h2>{dailyUnits.toFixed(2)} kWh</h2>
            </div>

            <div className="other-stat-card">
              <span>Monthly Consumption</span>
              <h2>{monthlyUnits.toFixed(2)} kWh</h2>
            </div>

            <div className="other-stat-card">
              <span>Yearly Consumption</span>
              <h2>{yearlyUnits.toFixed(2)} kWh</h2>
            </div>

            <div className="other-stat-card">
              <span>Estimated Monthly Bill</span>
              <h2>₹{monthlyBill.toFixed(2)}</h2>
            </div>
          </div>

          <div className="other-panel">
            <h2>Welcome to Your Energy Dashboard</h2>
            <p>
              Add your electrical appliances, monitor estimated energy
              consumption and discover ways to reduce electricity waste.
            </p>
            <button onClick={() => setActiveTab('Appliances')}>
              Manage Appliances →
            </button>
          </div>
        </section>
      )}

      {activeTab === 'Appliances' && (
        <section>
          <h2>Appliance Management</h2>

          <form className="other-form" onSubmit={addAppliance}>
            <input
              aria-label="Appliance name"
              placeholder="Appliance name"
              value={newAppliance.name}
              onChange={e => setNewAppliance({
                ...newAppliance,
                name: e.target.value
              })}
              required
            />

            <input
              type="number"
              aria-label="Power in watts"
              placeholder="Power (Watts)"
              min="1"
              value={newAppliance.watts}
              onChange={e => setNewAppliance({
                ...newAppliance,
                watts: e.target.value
              })}
              required
            />

            <input
              type="number"
              aria-label="Quantity"
              placeholder="Quantity"
              min="1"
              step="1"
              value={newAppliance.quantity}
              onChange={e => setNewAppliance({
                ...newAppliance,
                quantity: e.target.value
              })}
              required
            />

            <input
              type="number"
              aria-label="Hours per day"
              placeholder="Hours per day"
              min="0.1"
              max="24"
              step="0.1"
              value={newAppliance.hours}
              onChange={e => setNewAppliance({
                ...newAppliance,
                hours: e.target.value
              })}
              required
            />

            <button type="submit">+ Add Appliance</button>
            {formError && <p className="other-form-error" role="alert">{formError}</p>}
          </form>

          <div className="other-panel">
            {appliances.length === 0 ? (
              <p>No appliances added yet.</p>
            ) : (
              <div className="other-table-wrap">
                <table className="other-table">
                  <thead>
                    <tr>
                      <th>Appliance</th>
                      <th>Watts</th>
                      <th>Quantity</th>
                      <th>Hours/day</th>
                      <th>Daily kWh</th>
                      <th>Action</th>
                    </tr>
                  </thead>

                  <tbody>
                    {appliances.map(item => (
                      <tr key={item.id}>
                        <td>{item.name}</td>
                        <td>{item.watts} W</td>
                        <td>{item.quantity}</td>
                        <td>{item.hours}</td>
                        <td>
                          {(
                            item.watts *
                            item.quantity *
                            item.hours / 1000
                          ).toFixed(2)}
                        </td>
                        <td>
                          <button
                            className="other-delete-btn"
                            onClick={() => removeAppliance(item.id)}
                          >
                            Remove
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </section>
      )}

      {activeTab === 'Analytics' && (
        <section>
          <h2>Energy Analytics</h2>

          <div className="other-panel">
            <h3>Consumption Summary</h3>
            <p>Daily: {dailyUnits.toFixed(2)} kWh</p>
            <p>Weekly estimate: {(dailyUnits * 7).toFixed(2)} kWh</p>
            <p>Monthly: {monthlyUnits.toFixed(2)} kWh</p>
            <p>Yearly: {yearlyUnits.toFixed(2)} kWh</p>
          </div>

          <div className="other-panel">
            <h3>Appliance-wise Daily Usage</h3>
            {appliances.map(item => {
              const usage = item.watts * item.quantity * item.hours / 1000
              const share = dailyUnits ? (usage / dailyUnits) * 100 : 0
              return <div className="other-usage-item" key={item.id}><div><span>{item.name}</span><strong>{usage.toFixed(2)} kWh/day</strong></div><div className="other-usage-track"><i style={{ width: `${share}%` }} /></div></div>
            })}
            {appliances.length === 0 && <p>No appliances available to analyze.</p>}
          </div>
        </section>
      )}

      {activeTab === 'Bill Estimator' && (
        <section>
          <h2>Electricity Bill Estimator</h2>

          <div className="other-panel">
            <label className="other-tariff">Assumed electricity tariff (₹ per kWh)<input type="number" min="0" step="0.1" value={tariff} onChange={(e) => setTariff(Math.max(0, Number(e.target.value) || 0))} /></label>
            <h3>Estimated Monthly Units</h3>
            <h2>{monthlyUnits.toFixed(2)} kWh</h2>
            <h3>Estimated Monthly Bill</h3>
            <h1 className="other-bill">
              ₹{monthlyBill.toFixed(2)}
            </h1>
            <p>
              This is an estimate based on appliance wattage and daily
              operating hours. Actual bills may include different tariffs,
              fixed charges and taxes.
            </p>
          </div>
        </section>
      )}

      {activeTab === 'AI Assistant' && (
        <section>
          <h2>WattWise AI Assistant</h2>

          <div className="other-panel other-chat">
            <div className="other-answer">
              <strong>WattWise AI</strong>
              <p>{answer}</p>
              <small>Rule-based demo responses; no connected AI service.</small>
            </div>

            <form className="other-chat-form" onSubmit={askAssistant}>
              <input
                placeholder="Ask about bills, usage or saving energy..."
                value={question}
                onChange={e => setQuestion(e.target.value)}
                required
              />
              <button type="submit">Ask</button>
            </form>
          </div>
        </section>
      )}

      {activeTab === 'Reports & Export' && <section><h2>Reports & Export</h2><div className="other-panel other-report"><div><h3>Energy summary</h3><p>{appliances.length} appliance entries · {monthlyUnits.toFixed(1)} kWh estimated monthly use · ₹{monthlyBill.toFixed(0)} estimated monthly cost</p><small>Export the current modeled estimates and appliance inputs.</small></div><button onClick={exportReport}>↓ Download CSV</button></div><p className="other-demo-note">CSV contains demo inputs and estimates, not a utility statement.</p></section>}

      {activeTab === 'Settings' && <section><h2>Settings</h2><div className="other-panel"><h3>Local demo data</h3><p>Appliances and tariff are saved in this browser on this device. Energy estimates are not live readings.</p><button className="other-reset-btn" onClick={resetDemo}>Reset demo data</button></div></section>}

      <footer className="other-footer">
        WattWise AI — Understand. Optimize. Save. Sustain.
      </footer>
    </div>
  )
}

export default OtherDashboard
