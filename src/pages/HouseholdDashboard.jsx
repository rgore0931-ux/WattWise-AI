
import { useEffect, useState } from 'react'
import { validateApplianceWattage } from '../utils/applianceValidation'
import './HouseholdDashboard.css'

function HouseholdDashboard() {
  const [activeSection, setActiveSection] = useState('Overview')

  const initialAppliances = [
    { id: 1, name: 'Air Conditioner', category: 'Cooling', watts: 1500, hours: 6, quantity: 1 },
    { id: 2, name: 'Refrigerator', category: 'Kitchen', watts: 250, hours: 12, quantity: 1 },
    { id: 3, name: 'Ceiling Fan', category: 'Cooling', watts: 75, hours: 10, quantity: 3 },
    { id: 4, name: 'LED Lights', category: 'Lighting', watts: 12, hours: 6, quantity: 5 },
  ]

  const [appliances, setAppliances] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem('ww-household-appliances') || 'null'
      ) ?? initialAppliances
    } catch {
      return initialAppliances
    }
  })

  const [tariff, setTariff] = useState(() => {
    const saved = localStorage.getItem('ww-household-tariff')
    return saved === null ? 8 : Math.max(0, Number(saved) || 0)
  })

  const [newAppliance, setNewAppliance] = useState({
    name: '',
    category: 'Other',
    watts: '',
    hours: '',
    quantity: 1,
  })

  const [showForm, setShowForm] = useState(false)
  const [formError, setFormError] = useState('')
  const [wattageWarning, setWattageWarning] = useState(null)

  useEffect(() => {
    try {
      localStorage.setItem(
        'ww-household-appliances',
        JSON.stringify(appliances)
      )
      localStorage.setItem('ww-household-tariff', String(tariff))
    } catch {
      console.warn(
        'Browser storage is unavailable; household changes will last only for this session.'
      )
    }
  }, [appliances, tariff])

  // Calculate household energy consumption
  const dailyUnits = appliances.reduce(
    (total, item) =>
      total + (item.watts * item.hours * item.quantity) / 1000,
    0
  )

  const monthlyUnits = dailyUnits * 30
  const yearlyUnits = dailyUnits * 365
  const estimatedBill = monthlyUnits * tariff

  const navigation = [
    'Overview',
    'Appliances',
    'Energy Analytics',
    'Bill Forecast',
    'Reports & Export',
    'AI Insights',
    'Smart Recommendations',
  ]

  function exportReport() {
    const escapeCsvCell = (value) => {
      let text = String(value ?? '')
      if (/^[=+@\-\t\r]/.test(text)) text = `'${text}`
      return `"${text.replaceAll('"', '""')}"`
    }

    const rows = [
      ['WattWise AI Household Energy Report'],
      ['Daily estimate (kWh)', dailyUnits.toFixed(2)],
      ['Monthly estimate (kWh)', monthlyUnits.toFixed(2)],
      ['Yearly estimate (kWh)', yearlyUnits.toFixed(2)],
      ['Tariff (₹/kWh)', tariff],
      ['Estimated monthly bill (₹)', estimatedBill.toFixed(2)],
      [],
      ['Appliance', 'Category', 'Power (W)', 'Quantity', 'Hours/day', 'Daily kWh', 'Monthly kWh', 'Estimated monthly cost (₹)'],
      ...appliances.map((item) => {
        const dailyUsage = item.watts * item.hours * item.quantity / 1000
        const monthlyUsage = dailyUsage * 30
        return [item.name, item.category, item.watts, item.quantity, item.hours, dailyUsage.toFixed(2), monthlyUsage.toFixed(2), (monthlyUsage * tariff).toFixed(2)]
      }),
    ]
    const csv = rows.map((row) => row.map(escapeCsvCell).join(',')).join('\r\n')
    const url = URL.createObjectURL(new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8' }))
    const link = document.createElement('a')
    link.href = url
    link.download = 'wattwise-household-energy-report.csv'
    link.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 0)
  }

  // Save appliance after validation or user confirmation
  function saveAppliance() {
    setAppliances([
      ...appliances,
      {
        ...newAppliance,
        id: Date.now(),
        watts: Number(newAppliance.watts),
        hours: Number(newAppliance.hours),
        quantity: Number(newAppliance.quantity),
      },
    ])

    setFormError('')
    setWattageWarning(null)

    setNewAppliance({
      name: '',
      category: 'Other',
      watts: '',
      hours: '',
      quantity: 1,
    })

    setShowForm(false)
  }

  // Validate appliance before adding it
  function addAppliance(event) {
    event.preventDefault()

    if (
      !newAppliance.name.trim() ||
      !Number.isFinite(Number(newAppliance.watts)) ||
      Number(newAppliance.watts) <= 0 ||
      !Number.isFinite(Number(newAppliance.hours)) ||
      Number(newAppliance.hours) <= 0 ||
      Number(newAppliance.hours) > 24 ||
      !Number.isFinite(Number(newAppliance.quantity)) ||
      Number(newAppliance.quantity) < 1
    ) {
      setFormError(
        'Enter an appliance name, positive power, up to 24 hours per day, and a quantity of at least 1.'
      )
      setWattageWarning(null)
      return
    }

    // Call the common WattWise AI validation utility
    const result = validateApplianceWattage({
      applianceName: newAppliance.name,
      wattage: newAppliance.watts,
    })

    if (result.status === 'invalid') {
      setFormError(result.message)
      setWattageWarning(null)
      return
    }

    // Ask the user to review unusual or unknown wattage
    if (
      result.status === 'warning' ||
      result.status === 'needs_review'
    ) {
      setWattageWarning(result)
      setFormError('')
      return
    }

    // Save when the wattage is within the estimated range
    saveAppliance()
  }

  // Remove an appliance
  function removeAppliance(id) {
    setAppliances(appliances.filter((item) => item.id !== id))
  }

  // Update appliance form fields
  function updateNewAppliance(field, value) {
    setNewAppliance({
      ...newAppliance,
      [field]: value,
    })

    setFormError('')
    setWattageWarning(null)
  }

  return (
    <div className="household-dashboard">
      <aside className="household-sidebar">
        <div className="household-brand">
          <div className="household-brand-icon">W</div>
          <div>
            <h2>WattWise <span>AI</span></h2>
            <small>Energy Intelligence</small>
          </div>
        </div>

        <div className="household-profile">
          <div className="household-avatar">H</div>
          <div>
            <strong>Household User</strong>
            <small>Home Energy Profile</small>
          </div>
        </div>

        <p className="household-menu-title">MAIN MENU</p>

        <nav className="household-nav">
          {navigation.map((item) => (
            <button
              key={item}
              className={activeSection === item ? 'active' : ''}
              onClick={() => setActiveSection(item)}
            >
              <span>{{
                Overview: '◈',
                Appliances: '▦',
                'Energy Analytics': '▥',
                'Bill Forecast': '₹',
                'Reports & Export': '⇩',
                'AI Insights': '✧',
                'Smart Recommendations': '♧',
              }[item]}</span>
              {item}
            </button>
          ))}
        </nav>

        <button
          className="household-home-btn"
          onClick={() => window.location.href = '/'}
        >
          ← Back to Home
        </button>
      </aside>

      <main className="household-main">
        <header className="household-header">
          <div>
            <p>WATTWISE AI / HOUSEHOLD</p>
            <h1>{activeSection}</h1>
            <span>Your home energy intelligence centre</span>
          </div>

          <div className="household-header-right">
            <span className="household-status">● Demo Data</span>
            <div className="household-avatar">H</div>
          </div>
        </header>

        {/* OVERVIEW SECTION */}
        {activeSection === 'Overview' && (
          <>
            <section className="household-welcome">
              <div>
                <p>SMART ENERGY. SMARTER HOME.</p>
                <h2>Welcome to Your Household Dashboard</h2>
                <span>
                  Understand your energy usage and discover ways to save.
                </span>
              </div>
              <div className="household-welcome-icon">⌂</div>
            </section>

            <section className="household-stats">
              <article className="household-stat-card">
                <span>Daily Consumption</span>
                <h2>{dailyUnits.toFixed(2)} <small>kWh</small></h2>
                <p>Estimated daily usage</p>
              </article>

              <article className="household-stat-card">
                <span>Monthly Consumption</span>
                <h2>{monthlyUnits.toFixed(1)} <small>kWh</small></h2>
                <p>Based on 30 days</p>
              </article>

              <article className="household-stat-card">
                <span>Estimated Monthly Bill</span>
                <h2>₹{estimatedBill.toFixed(0)}</h2>
                <p>At ₹{tariff}/unit</p>
              </article>

              <article className="household-stat-card">
                <span>Registered Appliances</span>
                <h2>{appliances.length}</h2>
                <p>Appliance entries</p>
              </article>
            </section>

            <section className="household-content-grid">
              <article className="household-panel">
                <div className="household-panel-heading">
                  <div>
                    <h3>Energy Usage Summary</h3>
                    <p>Estimated household consumption</p>
                  </div>
                  <span className="household-tag">Overview</span>
                </div>

                <div className="household-energy-summary">
                  <div className="household-energy-circle">
                    <strong>{monthlyUnits.toFixed(0)}</strong>
                    <span>kWh / month</span>
                  </div>

                  <div className="household-energy-details">
                    <p>
                      <span></span> Daily
                      <strong>{dailyUnits.toFixed(2)} kWh</strong>
                    </p>
                    <p>
                      <span></span> Monthly
                      <strong>{monthlyUnits.toFixed(1)} kWh</strong>
                    </p>
                    <p>
                      <span></span> Yearly
                      <strong>{yearlyUnits.toFixed(0)} kWh</strong>
                    </p>
                  </div>
                </div>
              </article>

              <article className="household-panel">
                <div className="household-panel-heading">
                  <div>
                    <h3>AI Energy Insights</h3>
                    <p>Initial recommendations from your appliance data</p>
                  </div>
                  <span className="household-ai-icon">✧ AI</span>
                </div>

                <div className="household-insight">
                  <strong>⚡ Energy saving opportunity</strong>
                  <p>
                    Review your AC usage hours and temperature settings
                    to identify possible savings.
                  </p>
                </div>

                <div className="household-insight">
                  <strong>♧ Appliance efficiency</strong>
                  <p>
                    Check appliance wattage and operating hours for a
                    more accurate estimate.
                  </p>
                </div>
              </article>
            </section>

            <section className="household-panel household-bottom-panel">
              <div className="household-panel-heading">
                <div>
                  <h3>Quick Appliance Overview</h3>
                  <p>Your registered household appliances</p>
                </div>
                <button onClick={() => setActiveSection('Appliances')}>
                  View All →
                </button>
              </div>

              {appliances.slice(0, 4).map((item) => (
                <div className="household-appliance-row" key={item.id}>
                  <div>
                    <strong>{item.name}</strong>
                    <small>{item.category}</small>
                  </div>
                  <span>{item.watts} W</span>
                  <strong>
                    {(
                      (item.watts * item.hours * item.quantity) / 1000
                    ).toFixed(2)} kWh/day
                  </strong>
                </div>
              ))}
            </section>
          </>
        )}

        {/* APPLIANCES SECTION */}
        {activeSection === 'Appliances' && (
          <section className="household-panel">
            <div className="household-panel-heading">
              <div>
                <h3>Appliance Management</h3>
                <p>Add and manage your household appliances.</p>
              </div>

              <button
                onClick={() => {
                  setShowForm(!showForm)
                  setFormError('')
                  setWattageWarning(null)
                }}
              >
                {showForm ? 'Cancel' : '+ Add Appliance'}
              </button>
            </div>

            {showForm && (
              <form className="household-form" onSubmit={addAppliance}>
                {formError && (
                  <p className="household-form-error" role="alert">
                    {formError}
                  </p>
                )}

                {/* WATTAGE WARNING */}
                {wattageWarning && (
                  <div className="household-form-error" role="alert">
                    <strong>⚠ Wattage Verification</strong>

                    <p>{wattageWarning.message}</p>

                    {wattageWarning.range && (
                      <p>
                        Expected range: {wattageWarning.range.min} W –
                        {wattageWarning.range.max} W
                      </p>
                    )}

                    <p>Source: {wattageWarning.source}</p>

                    <button type="button" onClick={saveAppliance}>
                      Confirm and Save Anyway
                    </button>

                    <button
                      type="button"
                      onClick={() => setWattageWarning(null)}
                    >
                      Go Back and Correct
                    </button>
                  </div>
                )}

                <label>
                  Appliance Name
                  <input
                    value={newAppliance.name}
                    onChange={(e) =>
                      updateNewAppliance('name', e.target.value)
                    }
                    placeholder="e.g. Washing Machine"
                    required
                  />
                </label>

                <label>
                  Category
                  <select
                    value={newAppliance.category}
                    onChange={(e) =>
                      updateNewAppliance('category', e.target.value)
                    }
                  >
                    <option>Other</option>
                    <option>Cooling</option>
                    <option>Kitchen</option>
                    <option>Lighting</option>
                    <option>Entertainment</option>
                    <option>Cleaning</option>
                  </select>
                </label>

                <label>
                  Power (Watts)
                  <input
                    type="number"
                    min="1"
                    value={newAppliance.watts}
                    onChange={(e) =>
                      updateNewAppliance('watts', e.target.value)
                    }
                    required
                  />
                </label>

                <label>
                  Hours per day
                  <input
                    type="number"
                    min="0.1"
                    max="24"
                    step="0.1"
                    value={newAppliance.hours}
                    onChange={(e) =>
                      updateNewAppliance('hours', e.target.value)
                    }
                    required
                  />
                </label>

                <label>
                  Quantity
                  <input
                    type="number"
                    min="1"
                    value={newAppliance.quantity}
                    onChange={(e) =>
                      updateNewAppliance('quantity', e.target.value)
                    }
                    required
                  />
                </label>

                <button type="submit">Save Appliance</button>
              </form>
            )}

            <div className="household-appliance-list">
              {appliances.map((item) => (
                <div className="household-appliance-row" key={item.id}>
                  <div>
                    <strong>{item.name}</strong>
                    <small>
                      {item.category} · {item.quantity} unit(s)
                    </small>
                  </div>

                  <span>{item.watts} W</span>

                  <strong>
                    {(
                      (item.watts * item.hours * item.quantity) / 1000
                    ).toFixed(2)} kWh/day
                  </strong>

                  <button
                    className="household-delete-btn"
                    onClick={() => removeAppliance(item.id)}
                  >
                    Remove
                  </button>
                </div>
              ))}

              {appliances.length === 0 && (
                <p>No appliances added yet.</p>
              )}
            </div>
          </section>
        )}

        {/* ENERGY ANALYTICS SECTION */}
        {activeSection === 'Energy Analytics' && (
          <section className="household-panel">
            <h3>Energy Analytics</h3>
            <p>
              Estimated energy consumption from your registered appliances.
            </p>

            <div className="household-analytics-grid">
              <div>
                <span>Daily</span>
                <strong>{dailyUnits.toFixed(2)} kWh</strong>
              </div>
              <div>
                <span>Monthly</span>
                <strong>{monthlyUnits.toFixed(1)} kWh</strong>
              </div>
              <div>
                <span>Yearly</span>
                <strong>{yearlyUnits.toFixed(0)} kWh</strong>
              </div>
            </div>

            <p className="household-note">
              These are estimates, not live meter readings.
            </p>
          </section>
        )}

        {/* BILL FORECAST SECTION */}
        {activeSection === 'Bill Forecast' && (
          <section className="household-panel">
            <h3>Electricity Bill Forecast</h3>
            <p>
              Adjust your assumed electricity rate to estimate your bill.
            </p>

            <label className="household-tariff">
              Electricity rate (₹ per kWh)
              <input
                type="number"
                min="0"
                step="0.1"
                value={tariff}
                onChange={(e) =>
                  setTariff(Math.max(0, Number(e.target.value)))
                }
              />
            </label>

            <div className="household-forecast-total">
              <span>Estimated monthly bill</span>
              <strong>₹{estimatedBill.toFixed(2)}</strong>
              <small>
                {monthlyUnits.toFixed(1)} kWh × ₹{tariff}/unit
              </small>
            </div>

            <p className="household-note">
              Actual bills may vary due to tariff slabs, fixed charges,
              taxes and other fees.
            </p>
          </section>
        )}

        {activeSection === 'Reports & Export' && (
          <section className="household-panel">
            <div className="household-panel-heading">
              <div>
                <h3>Household Energy Report</h3>
                <p>Download your current appliance inputs and modeled estimates.</p>
              </div>
              <button onClick={exportReport} disabled={appliances.length === 0}>
                ↓ Download CSV
              </button>
            </div>

            <div className="household-analytics-grid">
              <div><span>Appliance entries</span><strong>{appliances.length}</strong></div>
              <div><span>Estimated monthly use</span><strong>{monthlyUnits.toFixed(1)} kWh</strong></div>
              <div><span>Estimated monthly cost</span><strong>₹{estimatedBill.toFixed(2)}</strong></div>
            </div>

            {appliances.length === 0 && <p>No appliances to export yet. Add an appliance first.</p>}
            <p className="household-note">The CSV contains demo inputs and estimates, not a utility statement or live meter readings.</p>
          </section>
        )}

        {/* AI INSIGHTS SECTION */}
        {activeSection === 'AI Insights' && (
          <section className="household-panel">
            <h3>AI Energy Insights</h3>
            <p>
              Demo insights based on the appliance details entered in
              this dashboard.
            </p>

            <div className="household-insight">
              <strong>⚡ Review high-power appliances</strong>
              <p>
                Your AC has a higher wattage than many household appliances.
                Check its actual rated power and usage.
              </p>
            </div>

            <div className="household-insight">
              <strong>♧ Improve data accuracy</strong>
              <p>
                Enter the wattage shown on each appliance label for
                better estimates.
              </p>
            </div>

            <p className="household-note">
              This is a rule-based demonstration, not a connected AI model yet.
            </p>
          </section>
        )}

        {/* SMART RECOMMENDATIONS SECTION */}
        {activeSection === 'Smart Recommendations' && (
          <section className="household-panel">
            <h3>Smart Energy Recommendations</h3>

            {[
              'Switch off lights and fans when rooms are not in use.',
              'Use energy-efficient LED lighting.',
              'Keep AC filters clean and use a sensible temperature setting.',
              'Avoid leaving chargers and devices plugged in unnecessarily.',
              'Check refrigerator door seals and avoid frequent opening.',
            ].map((tip, index) => (
              <div className="household-insight" key={index}>
                <strong>Tip {index + 1}</strong>
                <p>{tip}</p>
              </div>
            ))}
          </section>
        )}

        <footer className="household-footer">
          WattWise AI · Your Personal Energy Intelligence Platform
          <span>Illustrative estimates · Not live electricity readings</span>
        </footer>
      </main>
    </div>
  )
}

export default HouseholdDashboard
