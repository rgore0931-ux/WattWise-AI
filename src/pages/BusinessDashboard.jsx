
import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { validateApplianceWattage } from '../utils/applianceValidation'
import './BusinessDashboard.css'

const initialBusiness = {
  name: 'ABC Enterprises',
  type: 'Retail Shop',
  location: 'Pune, Maharashtra',
  size: 'Medium',
  workingHours: '9 AM - 8 PM',
  employees: '15',
}

const initialEquipment = [
  { id: 1, name: 'Air Conditioning', category: 'HVAC', watts: 2200, hours: 8, quantity: 2 },
  { id: 2, name: 'Display Lighting', category: 'Lighting', watts: 180, hours: 10, quantity: 12 },
  { id: 3, name: 'Refrigerated Display', category: 'Refrigeration', watts: 650, hours: 12, quantity: 2 },
  { id: 4, name: 'POS & Office Systems', category: 'Office', watts: 350, hours: 9, quantity: 3 },
]

const navigation = [
  ['Overview', '◈'],
  ['Business Profile', '▤'],
  ['Equipment Management', '▦'],
  ['Energy Analytics', '▥'],
  ['Cost & Bill Forecast', '₹'],
  ['Peak Usage Analysis', '⌁'],
  ['AI Insights', '✧'],
  ['Smart Recommendations', '♧'],
  ['Reports & Export', '⇩'],
  ['Settings', '⚙'],
]

function BusinessDashboard() {
  const navigate = useNavigate()

  const [activeSection, setActiveSection] = useState('Overview')

  const [business, setBusiness] = useState(() => {
    try {
      return {
        ...initialBusiness,
        ...JSON.parse(localStorage.getItem('ww-business-profile') || '{}'),
      }
    } catch {
      return initialBusiness
    }
  })

  const [formData, setFormData] = useState(business)
  const [isEditing, setIsEditing] = useState(false)

  const [equipment, setEquipment] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('ww-business-equipment') || 'null') || initialEquipment
    } catch {
      return initialEquipment
    }
  })

  const [tariff, setTariff] = useState(() => {
    const storedRate = localStorage.getItem('ww-business-tariff')
    return storedRate === null ? 10 : Math.max(0, Number(storedRate) || 0)
  })

  const [showForm, setShowForm] = useState(false)

  const [newEquipment, setNewEquipment] = useState({
    name: '',
    category: 'Other',
    watts: '',
    hours: '',
    quantity: 1,
  })

  const [notice, setNotice] = useState('')

  // Wattage validation states
  const [wattageWarning, setWattageWarning] = useState(null)
  const [pendingEquipment, setPendingEquipment] = useState(null)

  // Energy calculations
  const dailyKwh = useMemo(
    () =>
      equipment.reduce(
        (sum, item) =>
          sum + (item.watts * item.hours * item.quantity) / 1000,
        0
      ),
    [equipment]
  )

  const monthlyKwh = dailyKwh * 30
  const monthlyCost = monthlyKwh * tariff

  const sortedEquipment = [...equipment].sort(
    (a, b) => b.watts * b.hours * b.quantity - a.watts * a.hours * a.quantity
  )

  const peakShare = dailyKwh
    ? (sortedEquipment[0].watts *
        sortedEquipment[0].hours *
        sortedEquipment[0].quantity) /
      1000 /
      dailyKwh
    : 0

  // Save equipment
  function saveEquipment(next) {
    setEquipment(next)
    localStorage.setItem('ww-business-equipment', JSON.stringify(next))
  }

  // Add equipment with wattage validation
  function addEquipment(event) {
    event.preventDefault()

    const item = {
      ...newEquipment,
      id: Date.now(),
      watts: Number(newEquipment.watts),
      hours: Number(newEquipment.hours),
      quantity: Number(newEquipment.quantity),
    }

    if (
      !item.name.trim() ||
      !Number.isFinite(item.watts) ||
      item.watts <= 0 ||
      !Number.isFinite(item.hours) ||
      item.hours <= 0 ||
      item.hours > 24 ||
      !Number.isFinite(item.quantity) ||
      item.quantity <= 0
    ) {
      setNotice('Please enter valid equipment details.')
      return
    }

    const result = validateApplianceWattage({
      applianceName: item.name,
      wattage: item.watts,
    })

    if (result.status === 'invalid') {
      setPendingEquipment(null)
      setWattageWarning(result)
      return
    }

    if (result.status === 'valid') {
      saveNewEquipment(item)
      return
    }

    // Warning or unknown equipment requires user confirmation
    setPendingEquipment(item)
    setWattageWarning(result)
  }

  // Save validated equipment
  function saveNewEquipment(item) {
    saveEquipment([...equipment, item])

    setNewEquipment({
      name: '',
      category: 'Other',
      watts: '',
      hours: '',
      quantity: 1,
    })

    setShowForm(false)
    setWattageWarning(null)
    setPendingEquipment(null)

    setNotice('Equipment added. Your estimates have been updated.')
  }

  // Confirm unusual wattage
  function confirmEquipment() {
    if (!pendingEquipment) return

    saveNewEquipment(pendingEquipment)
  }

  // Clear old warning when user edits the form
  function updateEquipmentForm(field, value) {
    setNewEquipment((previous) => ({
      ...previous,
      [field]: value,
    }))

    setWattageWarning(null)
    setPendingEquipment(null)
  }

  // Save business profile
  function saveProfile(event) {
    event.preventDefault()

    setBusiness(formData)
    localStorage.setItem('ww-business-profile', JSON.stringify(formData))

    setIsEditing(false)
    setNotice('Business profile saved.')
  }

  // Save electricity tariff
  function saveTariff(value) {
    const next = Math.max(0, Number(value) || 0)

    setTariff(next)
    localStorage.setItem('ww-business-tariff', String(next))
  }

  // Export energy report
  function exportReport() {
    const rows = [
      ['WattWise AI Business Energy Report'],
      ['Business', business.name],
      ['Location', business.location],
      ['Estimated daily use (kWh)', dailyKwh.toFixed(2)],
      ['Estimated monthly use (kWh)', monthlyKwh.toFixed(2)],
      ['Rate (₹/kWh)', tariff],
      ['Estimated monthly cost (₹)', monthlyCost.toFixed(2)],
      [],
      ['Equipment', 'Category', 'Power (W)', 'Hours/day', 'Quantity', 'Estimated kWh/day'],
      ...equipment.map((item) => [
        item.name,
        item.category,
        item.watts,
        item.hours,
        item.quantity,
        ((item.watts * item.hours * item.quantity) / 1000).toFixed(2),
      ]),
    ]

    const csv = rows
      .map((row) =>
        row
          .map((cell) => `"${String(cell ?? '').replaceAll('"', '""')}"`)
          .join(',')
      )
      .join('\n')

    const url = URL.createObjectURL(
      new Blob([csv], { type: 'text/csv;charset=utf-8' })
    )

    const link = document.createElement('a')
    link.href = url
    link.download = 'wattwise-business-energy-report.csv'
    link.click()

    URL.revokeObjectURL(url)
  }

  // Equipment form
  const equipmentForm = (
    <form className="bd-form" onSubmit={addEquipment}>
      <label>
        Equipment name
        <input
          value={newEquipment.name}
          onChange={(e) => updateEquipmentForm('name', e.target.value)}
          placeholder="e.g. Water pump"
          required
        />
      </label>

      <label>
        Category
        <select
          value={newEquipment.category}
          onChange={(e) => updateEquipmentForm('category', e.target.value)}
        >
          {[
            'Other',
            'HVAC',
            'Lighting',
            'Refrigeration',
            'Office',
            'Production',
            'Pumps',
          ].map((item) => (
            <option key={item}>{item}</option>
          ))}
        </select>
      </label>

      <label>
        Rated power (W)
        <input
          type="number"
          min="1"
          value={newEquipment.watts}
          onChange={(e) => updateEquipmentForm('watts', e.target.value)}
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
          value={newEquipment.hours}
          onChange={(e) => updateEquipmentForm('hours', e.target.value)}
          required
        />
      </label>

      <label>
        Quantity
        <input
          type="number"
          min="1"
          value={newEquipment.quantity}
          onChange={(e) => updateEquipmentForm('quantity', e.target.value)}
          required
        />
      </label>

      {wattageWarning && (
        <div className="bd-wattage-warning" role="alert">
          <strong>⚠ Wattage Validation Warning</strong>

          <p>{wattageWarning.message}</p>

          {wattageWarning.range && (
            <p>
              Suggested range: {wattageWarning.range.min}–
              {wattageWarning.range.max} W
            </p>
          )}

          {wattageWarning.status !== 'invalid' && (
            <button
              type="button"
              className="bd-primary"
              onClick={confirmEquipment}
            >
              Confirm and Save Anyway
            </button>
          )}

          <button
            type="button"
            className="bd-secondary"
            onClick={() => {
              setWattageWarning(null)
              setPendingEquipment(null)
            }}
          >
            Go Back and Correct
          </button>
        </div>
      )}

      <button className="bd-primary" type="submit">
        Add equipment
      </button>
    </form>
  )

  // Equipment list
  const equipmentRows = equipment.map((item) => (
    <div className="bd-equipment-row" key={item.id}>
      <div>
        <strong>{item.name}</strong>
        <small>
          {item.category} · {item.quantity} unit(s)
        </small>
      </div>

      <span>{item.watts} W</span>
      <span>{item.hours} h/day</span>

      <strong>
        {(
          (item.watts * item.hours * item.quantity) /
          1000
        ).toFixed(2)}{' '}
        kWh/day
      </strong>

      <button
        className="bd-remove"
        onClick={() =>
          saveEquipment(
            equipment.filter((entry) => entry.id !== item.id)
          )
        }
        aria-label={`Remove ${item.name}`}
      >
        Remove
      </button>
    </div>
  ))

  return (
    <div className="business-dashboard">
      <aside className="business-sidebar">
        <div className="bd-brand">
          <div className="bd-brand-icon">W</div>
          <div>
            <h2>
              WattWise <span>AI</span>
            </h2>
            <small>Business intelligence</small>
          </div>
        </div>

        <div className="bd-user">
          <span>{business.name.charAt(0).toUpperCase()}</span>
          <div>
            <strong>{business.name}</strong>
            <small>{business.type}</small>
          </div>
        </div>

        <p className="bd-menu-label">BUSINESS MENU</p>

        <nav>
          {navigation.map(([item, icon]) => (
            <button
              key={item}
              className={activeSection === item ? 'active' : ''}
              onClick={() => {
                setActiveSection(item)
                setIsEditing(false)
                setNotice('')
              }}
            >
              <span>{icon}</span>
              {item}
            </button>
          ))}
        </nav>

        <button className="bd-home" onClick={() => navigate('/')}>
          ← Back to home
        </button>
      </aside>

      <main className="business-main">
        <header className="business-header">
          <div>
            <p>WATTWISE AI / BUSINESS</p>
            <h1>{activeSection}</h1>
            <span>Energy tools for {business.name}</span>
          </div>
          <span className="bd-status">● Demo estimates</span>
        </header>

        {notice && (
          <div className="bd-notice" role="status">
            {notice}
            <button
              onClick={() => setNotice('')}
              aria-label="Dismiss notification"
            >
              ×
            </button>
          </div>
        )}

        {activeSection === 'Overview' && (
          <>
            <section className="bd-welcome">
              <div>
                <p>BUSINESS ENERGY, MADE CLEAR</p>
                <h2>Welcome back, {business.name}</h2>
                <span>
                  Review your estimated consumption, costs, and equipment
                  performance.
                </span>
              </div>
              <span className="bd-welcome-mark">↗</span>
            </section>

            <section className="bd-stats">
              <article>
                <span>Daily consumption</span>
                <strong>
                  {dailyKwh.toFixed(1)} <small>kWh</small>
                </strong>
                <small>From registered equipment</small>
              </article>

              <article>
                <span>Monthly consumption</span>
                <strong>
                  {monthlyKwh.toFixed(0)} <small>kWh</small>
                </strong>
                <small>Estimated over 30 days</small>
              </article>

              <article>
                <span>Estimated monthly cost</span>
                <strong>
                  ₹
                  {monthlyCost.toLocaleString('en-IN', {
                    maximumFractionDigits: 0,
                  })}
                </strong>
                <small>At ₹{tariff}/kWh</small>
              </article>

              <article>
                <span>Equipment entries</span>
                <strong>{equipment.length}</strong>
                <small>Tracked equipment types</small>
              </article>
            </section>

            <div className="bd-columns">
              <section className="bd-panel">
                <div className="bd-panel-title">
                  <div>
                    <h2>Top energy users</h2>
                    <p>Estimated daily consumption by equipment</p>
                  </div>
                  <button
                    className="bd-link"
                    onClick={() => setActiveSection('Equipment Management')}
                  >
                    Manage →
                  </button>
                </div>

                {sortedEquipment.slice(0, 5).map((item) => {
                  const value =
                    (item.watts * item.hours * item.quantity) / 1000

                  return (
                    <div className="bd-meter" key={item.id}>
                      <div>
                        <span>{item.name}</span>
                        <strong>{value.toFixed(1)} kWh</strong>
                      </div>
                      <div className="bd-track">
                        <i
                          style={{
                            width: `${
                              dailyKwh
                                ? Math.max(3, (value / dailyKwh) * 100)
                                : 0
                            }%`,
                          }}
                        />
                      </div>
                    </div>
                  )
                })}

                {!equipment.length && (
                  <p className="bd-empty">
                    Add equipment to see usage here.
                  </p>
                )}
              </section>

              <section className="bd-panel">
                <div className="bd-panel-title">
                  <div>
                    <h2>Energy check-in</h2>
                    <p>Based on your equipment estimates</p>
                  </div>
                  <span className="bd-ai-pill">✧ AI</span>
                </div>

                <div className="bd-insight">
                  <strong>Largest estimated load</strong>
                  <p>
                    {sortedEquipment[0]?.name || 'No equipment yet'} accounts
                    for {Math.round(peakShare * 100)}% of modeled daily usage.
                    Review its operating schedule.
                  </p>
                </div>

                <div className="bd-insight">
                  <strong>Improve estimate accuracy</strong>
                  <p>
                    Use the rated power from each equipment label and typical
                    operating hours.
                  </p>
                </div>

                <p className="bd-note">
                  Rule-based demo guidance; no meter or AI service is connected.
                </p>
              </section>
            </div>

            <section className="bd-panel">
              <div className="bd-panel-title">
                <div>
                  <h2>Quick equipment view</h2>
                  <p>Your largest modeled loads</p>
                </div>
                <button
                  className="bd-link"
                  onClick={() => setActiveSection('Equipment Management')}
                >
                  View all →
                </button>
              </div>
              {equipmentRows.slice(0, 3)}
            </section>
          </>
        )}

        {activeSection === 'Business Profile' && (
          <section className="bd-panel">
            <div className="bd-panel-title">
              <div>
                <h2>Business information</h2>
                <p>Details used to personalize your dashboard</p>
              </div>

              {!isEditing && (
                <button
                  className="bd-secondary"
                  onClick={() => {
                    setFormData(business)
                    setIsEditing(true)
                  }}
                >
                  Edit profile
                </button>
              )}
            </div>

            {isEditing ? (
              <form
                className="bd-form bd-profile-form"
                onSubmit={saveProfile}
              >
                <label>
                  Business name
                  <input
                    name="name"
                    value={formData.name}
                    onChange={(e) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                    required
                  />
                </label>

                <label>
                  Business type
                  <select
                    value={formData.type}
                    onChange={(e) =>
                      setFormData({ ...formData, type: e.target.value })
                    }
                  >
                    {[
                      'Retail Shop',
                      'Supermarket / Mall',
                      'Office / IT Company',
                      'Hotel',
                      'Restaurant',
                      'Factory / Manufacturing',
                      'Hospital / Clinic',
                      'School / College',
                      'Other / Custom',
                    ].map((item) => (
                      <option key={item}>{item}</option>
                    ))}
                  </select>
                </label>

                <label>
                  Location
                  <input
                    value={formData.location}
                    onChange={(e) =>
                      setFormData({ ...formData, location: e.target.value })
                    }
                    required
                  />
                </label>

                <label>
                  Business size
                  <select
                    value={formData.size}
                    onChange={(e) =>
                      setFormData({ ...formData, size: e.target.value })
                    }
                  >
                    {['Small', 'Medium', 'Large', 'Enterprise'].map((item) => (
                      <option key={item}>{item}</option>
                    ))}
                  </select>
                </label>

                <label>
                  Working hours
                  <input
                    value={formData.workingHours}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        workingHours: e.target.value,
                      })
                    }
                  />
                </label>

                <label>
                  Employees
                  <input
                    type="number"
                    min="0"
                    value={formData.employees}
                    onChange={(e) =>
                      setFormData({ ...formData, employees: e.target.value })
                    }
                    required
                  />
                </label>

                <div className="bd-form-actions">
                  <button className="bd-primary">Save profile</button>
                  <button
                    type="button"
                    className="bd-secondary"
                    onClick={() => setIsEditing(false)}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            ) : (
              <div className="bd-info-grid">
                {[
                  ['Business name', business.name],
                  ['Business type', business.type],
                  ['Location', business.location],
                  ['Business size', business.size],
                  ['Working hours', business.workingHours],
                  ['Employees', business.employees],
                ].map(([label, value]) => (
                  <article key={label}>
                    <span>{label}</span>
                    <strong>{value || 'Not set'}</strong>
                  </article>
                ))}
              </div>
            )}
          </section>
        )}

        {activeSection === 'Equipment Management' && (
          <section className="bd-panel">
            <div className="bd-panel-title">
              <div>
                <h2>Equipment register</h2>
                <p>
                  Track rated power and typical daily runtime for estimates.
                </p>
              </div>
              <button
                className="bd-primary"
                onClick={() => {
                  setShowForm(!showForm)
                  setWattageWarning(null)
                  setPendingEquipment(null)
                }}
              >
                {showForm ? 'Cancel' : '+ Add equipment'}
              </button>
            </div>

            {showForm && equipmentForm}

            <div className="bd-equipment-head">
              <span>Equipment</span>
              <span>Rated power</span>
              <span>Runtime</span>
              <span>Daily estimate</span>
              <span />
            </div>

            {equipmentRows}

            {!equipment.length && (
              <p className="bd-empty">
                No equipment added. Add an entry to start estimating usage.
              </p>
            )}
          </section>
        )}

        {activeSection === 'Energy Analytics' && (
          <section className="bd-panel">
            <h2>Energy analytics</h2>
            <p className="bd-lede">
              Estimated use from the equipment and schedules in your register.
            </p>

            <div className="bd-analytics-grid">
              <article>
                <span>Daily</span>
                <strong>{dailyKwh.toFixed(2)} kWh</strong>
              </article>
              <article>
                <span>Monthly</span>
                <strong>{monthlyKwh.toFixed(1)} kWh</strong>
              </article>
              <article>
                <span>Annualized</span>
                <strong>{(dailyKwh * 365).toFixed(0)} kWh</strong>
              </article>
              <article>
                <span>Average daily cost</span>
                <strong>₹{(dailyKwh * tariff).toFixed(0)}</strong>
              </article>
            </div>

            <h3 className="bd-subhead">
              Daily consumption by equipment
            </h3>

            {sortedEquipment.map((item) => {
              const value =
                (item.watts * item.hours * item.quantity) / 1000

              return (
                <div className="bd-meter" key={item.id}>
                  <div>
                    <span>{item.name}</span>
                    <strong>{value.toFixed(2)} kWh/day</strong>
                  </div>
                  <div className="bd-track">
                    <i
                      style={{
                        width: `${
                          dailyKwh
                            ? Math.max(3, (value / dailyKwh) * 100)
                            : 0
                        }%`,
                      }}
                    />
                  </div>
                </div>
              )
            })}

            {!equipment.length && (
              <p className="bd-empty">
                Add equipment to generate an estimate.
              </p>
            )}

            <p className="bd-note">
              These are modeled estimates, not live meter readings or utility data.
            </p>
          </section>
        )}

        {activeSection === 'Cost & Bill Forecast' && (
          <section className="bd-panel">
            <h2>Cost and bill forecast</h2>
            <p className="bd-lede">
              Set an assumed energy rate to estimate your monthly usage cost.
            </p>

            <label className="bd-rate">
              Electricity rate (₹ per kWh)
              <input
                type="number"
                min="0"
                step="0.1"
                value={tariff}
                onChange={(e) => saveTariff(e.target.value)}
              />
            </label>

            <div className="bd-forecast">
              <span>Estimated monthly energy cost</span>
              <strong>
                ₹
                {monthlyCost.toLocaleString('en-IN', {
                  maximumFractionDigits: 2,
                })}
              </strong>
              <small>
                {monthlyKwh.toFixed(1)} kWh × ₹{tariff}/kWh · 30 day estimate
              </small>
            </div>

            <div className="bd-analytics-grid">
              <article>
                <span>Estimated daily cost</span>
                <strong>₹{(dailyKwh * tariff).toFixed(2)}</strong>
              </article>
              <article>
                <span>Estimated annual cost</span>
                <strong>
                  ₹
                  {(dailyKwh * 365 * tariff).toLocaleString('en-IN', {
                    maximumFractionDigits: 0,
                  })}
                </strong>
              </article>
            </div>

            <p className="bd-note">
              Excludes demand charges, taxes, fixed fees, tariff slabs, and
              time-of-use pricing. Check your utility bill for the applicable rate.
            </p>
          </section>
        )}

        {activeSection === 'Peak Usage Analysis' && (
          <section className="bd-panel">
            <h2>Peak usage analysis</h2>
            <p className="bd-lede">
              Identify the equipment that contributes most to modeled daily energy use.
            </p>

            {sortedEquipment.map((item, index) => {
              const value =
                (item.watts * item.hours * item.quantity) / 1000

              return (
                <div className="bd-peak-row" key={item.id}>
                  <span className="bd-rank">{index + 1}</span>
                  <div className="bd-peak-name">
                    <strong>{item.name}</strong>
                    <div className="bd-track">
                      <i
                        style={{
                          width: `${
                            dailyKwh
                              ? Math.max(3, (value / dailyKwh) * 100)
                              : 0
                          }%`,
                        }}
                      />
                    </div>
                  </div>
                  <strong>
                    {value.toFixed(2)} <small>kWh/day</small>
                  </strong>
                  <span>
                    {dailyKwh ? ((value / dailyKwh) * 100).toFixed(0) : 0}%
                  </span>
                </div>
              )
            })}

            {!equipment.length && (
              <p className="bd-empty">
                Add equipment to analyze modeled peak contributors.
              </p>
            )}

            <div className="bd-insight">
              <strong>How to use this view</strong>
              <p>
                This ranks energy over a day, not simultaneous electrical demand.
                Enter operating hours and quantities carefully; meter data is
                needed to identify actual peak demand periods.
              </p>
            </div>
          </section>
        )}

        {activeSection === 'AI Insights' && (
          <section className="bd-panel">
            <h2>Energy insights</h2>
            <p className="bd-lede">
              Demo observations calculated from your equipment register.
            </p>

            <div className="bd-insight">
              <strong>
                Highest modeled daily use:{' '}
                {sortedEquipment[0]?.name || 'No equipment'}
              </strong>
              <p>
                {sortedEquipment[0]
                  ? `${(
                      (sortedEquipment[0].watts *
                        sortedEquipment[0].hours *
                        sortedEquipment[0].quantity) /
                      1000
                    ).toFixed(2)} kWh/day, about ${Math.round(
                      peakShare * 100
                    )}% of the modeled total.`
                  : 'Add equipment to see usage insights.'}
              </p>
            </div>

            <div className="bd-insight">
              <strong>Cost estimate</strong>
              <p>
                At ₹{tariff}/kWh, registered equipment models to ₹
                {monthlyCost.toLocaleString('en-IN', {
                  maximumFractionDigits: 0,
                })}{' '}
                per 30 days.
              </p>
            </div>

            <div className="bd-insight">
              <strong>Data quality</strong>
              <p>
                Estimates improve when rated watts and typical operating hours
                reflect actual equipment use.
              </p>
            </div>

            <p className="bd-note">
              Rule-based demonstration. No external AI model or live meter is connected.
            </p>
          </section>
        )}

        {activeSection === 'Smart Recommendations' && (
          <section className="bd-panel">
            <h2>Smart recommendations</h2>
            <p className="bd-lede">
              Practical checks for common business energy loads.
            </p>

            {[
              [
                'Review HVAC schedules',
                'Match air conditioning hours to occupancy and verify filters and thermostat settings.',
              ],
              [
                'Check lighting zones',
                'Switch off unoccupied areas and consider efficient lighting where suitable.',
              ],
              [
                'Inspect refrigeration',
                'Check door seals and condenser cleanliness; keep ventilation clear.',
              ],
              [
                'Shift flexible work',
                'Where operations allow, move non-urgent high-load tasks away from busy periods.',
              ],
              [
                'Compare estimates with bills',
                'Use your actual bill rate and meter readings to refine cost and usage estimates.',
              ],
            ].map(([title, detail]) => (
              <div className="bd-insight" key={title}>
                <strong>{title}</strong>
                <p>{detail}</p>
              </div>
            ))}

            <p className="bd-note">
              Recommendations are general guidance and should be checked against
              equipment instructions and business needs.
            </p>
          </section>
        )}

        {activeSection === 'Reports & Export' && (
          <section className="bd-panel">
            <h2>Reports and export</h2>
            <p className="bd-lede">
              Download the current profile, equipment register, and modeled
              energy summary as a CSV file.
            </p>

            <div className="bd-report-card">
              <div>
                <strong>Business energy summary</strong>
                <p>
                  {equipment.length} equipment entries · {monthlyKwh.toFixed(1)}{' '}
                  kWh estimated monthly use · ₹{monthlyCost.toFixed(0)} estimated
                  monthly energy cost
                </p>
              </div>
              <button className="bd-primary" onClick={exportReport}>
                ↓ Download CSV
              </button>
            </div>

            <p className="bd-note">
              Exports contain the current demo inputs and calculations. They do
              not represent a utility statement.
            </p>
          </section>
        )}

        {activeSection === 'Settings' && (
          <section className="bd-panel">
            <h2>Dashboard settings</h2>
            <p className="bd-lede">
              Manage local demo data and estimate preferences.
            </p>

            <label className="bd-rate">
              Default electricity rate (₹ per kWh)
              <input
                type="number"
                min="0"
                step="0.1"
                value={tariff}
                onChange={(e) => saveTariff(e.target.value)}
              />
            </label>

            <div className="bd-insight">
              <strong>Data storage</strong>
              <p>
                Profile, equipment, and rate are stored in this browser on this device.
              </p>
            </div>

            <button
              className="bd-danger"
              onClick={() => {
                localStorage.removeItem('ww-business-profile')
                localStorage.removeItem('ww-business-equipment')
                localStorage.removeItem('ww-business-tariff')

                setBusiness(initialBusiness)
                setFormData(initialBusiness)
                setEquipment(initialEquipment)
                setTariff(10)
                setNotice('Demo data has been reset.')
              }}
            >
              Reset demo data
            </button>
          </section>
        )}

        <footer className="bd-footer">
          WattWise AI · Business energy workspace
          <span>Illustrative estimates · Not live electricity readings</span>
        </footer>
      </main>
    </div>
  )
}

export default BusinessDashboard
