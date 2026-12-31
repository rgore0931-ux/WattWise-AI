
import { useEffect, useMemo, useState } from 'react'
import './FarmerDashboard.css'

function FarmerDashboard() {
  const loadSaved = (key, fallback) => {
    try { return JSON.parse(localStorage.getItem(key) || 'null') ?? fallback } catch { return fallback }
  }
  const [activeSection, setActiveSection] = useState('Overview')

  const [farm, setFarm] = useState(() => loadSaved('ww-farmer-profile', {
    name: '',
    location: '',
    landArea: '',
    crop: ''
  }))

  const [equipment, setEquipment] = useState(() => loadSaved('ww-farmer-equipment', []))
  const [showForm, setShowForm] = useState(false)
  const [equipmentError, setEquipmentError] = useState('')

  const [form, setForm] = useState({
    name: '',
    category: 'Water Pump',
    quantity: '1',
    hp: '',
    wattage: '',
    hours: ''
  })

  const [message, setMessage] = useState('')
  const [chat, setChat] = useState([
    {
      sender: 'ai',
      text: 'Namaste! I am your WattWise AI Farmer Assistant. Ask me about farm electricity and energy savings.'
    }
  ])

  useEffect(() => {
    try {
      localStorage.setItem('ww-farmer-profile', JSON.stringify(farm))
      localStorage.setItem('ww-farmer-equipment', JSON.stringify(equipment))
    } catch {
      console.warn('Browser storage is unavailable; farmer changes will last only for this session.')
    }
  }, [farm, equipment])

  const menuItems = [
    { name: 'Overview', icon: '📊' },
    { name: 'Farm Profile', icon: '👨‍🌾' },
    { name: 'My Equipment', icon: '⚙️' },
    { name: 'Irrigation', icon: '💧' },
    { name: 'Energy Analytics', icon: '📈' },
    { name: 'AI Farmer Assistant', icon: '🤖' },
    { name: 'Saving Tips', icon: '🌱' }
  ]

  const dailyUnits = useMemo(() => {
    return equipment.reduce((total, item) => {
      const watts = Number(item.wattage) || 0
      const quantity = Number(item.quantity) || 0
      const hours = Number(item.hours) || 0

      return total + (watts * quantity * hours) / 1000
    }, 0)
  }, [equipment])

  const monthlyUnits = dailyUnits * 30
  const estimatedBill = monthlyUnits * 8

  const handleFarmChange = (event) => {
    const { name, value } = event.target

    setFarm((previous) => ({
      ...previous,
      [name]: value
    }))
  }

  const handleFormChange = (event) => {
    const { name, value } = event.target

    setForm((previous) => ({
      ...previous,
      [name]: value
    }))
  }

  const handleAddEquipment = (event) => {
    event.preventDefault()

    if (
      !form.name.trim() ||
      Number(form.quantity) < 1 ||
      Number(form.wattage) <= 0 ||
      Number(form.hours) <= 0 ||
      Number(form.hours) > 24
    ) {
      setEquipmentError('Enter an equipment name, positive wattage and quantity, and up to 24 operating hours.')
      return
    }

    const newEquipment = {
      ...form,
      id: Date.now()
    }

    setEquipment((previous) => [...previous, newEquipment])
    setEquipmentError('')

    setForm({
      name: '',
      category: 'Water Pump',
      quantity: '1',
      hp: '',
      wattage: '',
      hours: ''
    })

    setShowForm(false)
  }

  const deleteEquipment = (id) => {
    setEquipment((previous) =>
      previous.filter((item) => item.id !== id)
    )
  }

  const handleAssistant = (event) => {
    event.preventDefault()

    if (!message.trim()) return

    const question = message.toLowerCase()

    let answer = ''

    if (question.includes('pump') || question.includes('irrigation')) {
      answer = 'Use an appropriately sized pump, check for water leakage, and avoid unnecessary pumping hours. Your equipment details can help estimate electricity consumption.'
    } else if (question.includes('bill') || question.includes('cost')) {
      answer = `Your current estimated monthly electricity cost is ₹${estimatedBill.toFixed(2)} based on the equipment details entered and an assumed tariff of ₹8 per unit.`
    } else if (question.includes('solar')) {
      answer = 'Solar-powered agricultural pumps may reduce dependence on grid electricity. Compare installation costs, available subsidies and your irrigation requirements.'
    } else {
      answer = 'To save electricity, maintain motors and pumps regularly, avoid unnecessary operating hours and check your equipment capacity.'
    }

    setChat((previous) => [
      ...previous,
      { sender: 'user', text: message },
      { sender: 'ai', text: answer }
    ])

    setMessage('')
  }

  const renderContent = () => {
    switch (activeSection) {
      case 'Farm Profile':
        return (
          <section className="farmer-panel">
            <h2>My Farm Profile</h2>
            <p>Enter your farm details to personalize your energy dashboard.</p>

            <form className="farmer-form" onSubmit={(event) => event.preventDefault()}>
              <label>Farm Name</label>
              <input
                name="name"
                value={farm.name}
                onChange={handleFarmChange}
                placeholder="Enter your farm name"
              />

              <label>Farm Location</label>
              <input
                name="location"
                value={farm.location}
                onChange={handleFarmChange}
                placeholder="Village, district, state"
              />

              <label>Land Area (acres)</label>
              <input
                name="landArea"
                type="number"
                min="0"
                value={farm.landArea}
                onChange={handleFarmChange}
                placeholder="Enter land area"
              />

              <label>Main Crop</label>
              <input
                name="crop"
                value={farm.crop}
                onChange={handleFarmChange}
                placeholder="e.g. Cotton, Soybean, Wheat"
              />
            </form>
          </section>
        )

      case 'My Equipment':
        return (
          <section className="farmer-panel">
            <div className="farmer-section-heading">
              <div>
                <h2>My Farm Equipment</h2>
                <p>Manage your agricultural electrical equipment.</p>
              </div>

              <button
                className="farmer-primary-button"
                onClick={() => setShowForm(!showForm)}
              >
                {showForm ? 'Cancel' : '+ Add Equipment'}
              </button>
            </div>

            {showForm && (
              <form className="farmer-form" onSubmit={handleAddEquipment}>
                <label>Equipment Name</label>
                <input
                  name="name"
                  value={form.name}
                  onChange={handleFormChange}
                  placeholder="e.g. Borewell Pump"
                  required
                />

                <label>Equipment Category</label>
                <select
                  name="category"
                  value={form.category}
                  onChange={handleFormChange}
                >
                  <option>Water Pump</option>
                  <option>Electric Motor</option>
                  <option>Drip Irrigation</option>
                  <option>Sprinkler System</option>
                  <option>Tractor / Machinery</option>
                  <option>Cold Storage</option>
                  <option>Solar Pump</option>
                  <option>Other</option>
                </select>

                <label>Quantity</label>
                <input
                  name="quantity"
                  type="number"
                  min="1"
                  value={form.quantity}
                  onChange={handleFormChange}
                  required
                />

                <label>Motor Capacity (HP)</label>
                <input
                  name="hp"
                  type="number"
                  min="0"
                  step="0.1"
                  value={form.hp}
                  onChange={handleFormChange}
                  placeholder="e.g. 5"
                />

                <label>Power (Watts)</label>
                <input
                  name="wattage"
                  type="number"
                  min="1"
                  value={form.wattage}
                  onChange={handleFormChange}
                  placeholder="Enter rated wattage"
                  required
                />

                <label>Daily Usage (Hours)</label>
                <input
                  name="hours"
                  type="number"
                  min="0.1"
                  max="24"
                  step="0.1"
                  value={form.hours}
                  onChange={handleFormChange}
                  placeholder="e.g. 4"
                  required
                />

                <button className="farmer-primary-button" type="submit">
                  Save Equipment
                </button>
                {equipmentError && <p className="farmer-form-error" role="alert">{equipmentError}</p>}
              </form>
            )}

            <div className="farmer-equipment-list">
              {equipment.length === 0 ? (
                <p>No equipment added yet. Start by adding your first device.</p>
              ) : (
                equipment.map((item) => (
                  <article className="farmer-equipment-card" key={item.id}>
                    <div>
                      <h3>⚙️ {item.name}</h3>
                      <p>{item.category} · {item.quantity} unit(s)</p>
                      <p>{item.wattage} W · {item.hours} hours/day</p>
                    </div>

                    <button
                      className="farmer-delete-button"
                      onClick={() => deleteEquipment(item.id)}
                    >
                      Delete
                    </button>
                  </article>
                ))
              )}
            </div>
          </section>
        )

      case 'Irrigation':
        return (
          <section className="farmer-panel">
            <h2>Irrigation Management</h2>
            <p>Review the energy use of your irrigation equipment.</p>

            <div className="farmer-info-card">
              <span>💧</span>
              <h3>Water Pump Monitoring</h3>
              <p>
                {equipment.filter((item) =>
                  item.category === 'Water Pump' ||
                  item.category === 'Electric Motor'
                ).length} pump or motor entries added.
              </p>
            </div>

            <p>
              Add your pump and motor details under My Equipment to calculate
              estimated electricity consumption.
            </p>
          </section>
        )

      case 'Energy Analytics':
        return (
          <section className="farmer-panel">
            <h2>Farm Energy Analytics</h2>
            <p>Estimates based on your entered equipment details.</p>

            <div className="farmer-stats">
              <div className="farmer-stat-card">
                <span>Daily Consumption</span>
                <h3>{dailyUnits.toFixed(2)} kWh</h3>
              </div>

              <div className="farmer-stat-card">
                <span>Monthly Consumption</span>
                <h3>{monthlyUnits.toFixed(2)} kWh</h3>
              </div>

              <div className="farmer-stat-card">
                <span>Estimated Monthly Bill</span>
                <h3>₹{estimatedBill.toFixed(2)}</h3>
              </div>
            </div>

            <p className="farmer-note">
              Assumption: 30 days per month and ₹8 per kWh. Actual agricultural
              electricity tariffs may differ. These are estimates, not live meter readings.
            </p>
          </section>
        )

      case 'AI Farmer Assistant':
        return (
          <section className="farmer-panel">
            <h2>🤖 AI Farmer Assistant</h2>
            <p>Ask questions about farm electricity and energy savings.</p>

            <div className="farmer-chat">
              {chat.map((item, index) => (
                <div
                  key={index}
                  className={`farmer-chat-message ${item.sender}`}
                >
                  {item.text}
                </div>
              ))}
            </div>

            <form className="farmer-chat-form" onSubmit={handleAssistant}>
              <input
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                placeholder="Ask about pumps, bills or solar energy..."
              />
              <button className="farmer-primary-button" type="submit">
                Send
              </button>
            </form>

            <p className="farmer-note">
              This is a basic demonstration assistant. Real AI integration will
              be added in a later development stage.
            </p>
          </section>
        )

      case 'Saving Tips':
        return (
          <section className="farmer-panel">
            <h2>🌱 Energy Saving Tips for Farmers</h2>

            <div className="farmer-tip">
              <h3>💧 Maintain water pumps</h3>
              <p>Regular maintenance can help avoid inefficient operation.</p>
            </div>

            <div className="farmer-tip">
              <h3>☀️ Explore solar pumps</h3>
              <p>Compare solar pumping options with your irrigation needs.</p>
            </div>

            <div className="farmer-tip">
              <h3>⚡ Avoid unnecessary operation</h3>
              <p>Track pump operating hours and prevent avoidable energy use.</p>
            </div>

            <div className="farmer-tip">
              <h3>🔧 Check motor capacity</h3>
              <p>Use equipment suited to your actual water and farm requirements.</p>
            </div>
          </section>
        )

      default:
        return (
          <>
            <div className="farmer-welcome">
              <p>FARM ENERGY INTELLIGENCE</p>
              <h2>Welcome to Your Farm Dashboard 🌾</h2>
              <span>
                Understand your farm energy. Optimize irrigation. Save electricity.
              </span>
            </div>

            <div className="farmer-stats">
              <div className="farmer-stat-card">
                <span>Farm Equipment</span>
                <h3>{equipment.length}</h3>
                <small>Added equipment entries</small>
              </div>

              <div className="farmer-stat-card">
                <span>Daily Energy</span>
                <h3>{dailyUnits.toFixed(2)} kWh</h3>
                <small>Estimated consumption</small>
              </div>

              <div className="farmer-stat-card">
                <span>Monthly Energy</span>
                <h3>{monthlyUnits.toFixed(2)} kWh</h3>
                <small>30-day estimate</small>
              </div>

              <div className="farmer-stat-card">
                <span>Estimated Bill</span>
                <h3>₹{estimatedBill.toFixed(2)}</h3>
                <small>At assumed ₹8/unit</small>
              </div>
            </div>

            <div className="farmer-dashboard-grid">
              <div className="farmer-panel">
                <h2>🚜 Farm Information</h2>
                <p><strong>Farm:</strong> {farm.name || 'Not added yet'}</p>
                <p><strong>Location:</strong> {farm.location || 'Not added yet'}</p>
                <p><strong>Land:</strong> {farm.landArea ? `${farm.landArea} acres` : 'Not added yet'}</p>
                <p><strong>Crop:</strong> {farm.crop || 'Not added yet'}</p>

                <button
                  className="farmer-primary-button"
                  onClick={() => setActiveSection('Farm Profile')}
                >
                  Complete Farm Profile
                </button>
              </div>

              <div className="farmer-panel">
                <h2>💧 Irrigation Overview</h2>
                <p>Manage pumps and irrigation equipment.</p>
                <button
                  className="farmer-primary-button"
                  onClick={() => setActiveSection('Irrigation')}
                >
                  View Irrigation
                </button>
              </div>

              <div className="farmer-panel">
                <h2>⚙️ Equipment Overview</h2>
                <p>{equipment.length} equipment entries currently added.</p>
                <button
                  className="farmer-primary-button"
                  onClick={() => setActiveSection('My Equipment')}
                >
                  Manage Equipment
                </button>
              </div>

              <div className="farmer-panel">
                <h2>🤖 Farmer Assistant</h2>
                <p>Get basic guidance about farm energy usage.</p>
                <button
                  className="farmer-primary-button"
                  onClick={() => setActiveSection('AI Farmer Assistant')}
                >
                  Ask Assistant
                </button>
              </div>
            </div>
          </>
        )
    }
  }

  return (
    <div className="farmer-dashboard">
      <aside className="farmer-sidebar">
        <div className="farmer-brand">
          <h2>WattWise <span>AI</span></h2>
          <p>FARMER EDITION</p>
        </div>

        <div className="farmer-menu">
          <p className="farmer-menu-label">FARM MANAGEMENT</p>

          {menuItems.map((item) => (
            <button
              key={item.name}
              className={`farmer-menu-item ${
                activeSection === item.name ? 'active' : ''
              }`}
              onClick={() => setActiveSection(item.name)}
            >
              <span>{item.icon}</span>
              {item.name}
            </button>
          ))}
        </div>

        <div className="farmer-sidebar-bottom">
          <p>ART Vision Team</p>
          <button onClick={() => window.location.href = '/'}>
            ← Back to Home
          </button>
        </div>
      </aside>

      <main className="farmer-main">
        <header className="farmer-header">
          <div>
            <p>WATTWISE AI / FARMER</p>
            <h1>{activeSection}</h1>
          </div>

          <div className="farmer-user">
            <span>🌾</span>
            <div>
              <strong>Farmer</strong>
              <small>Custom Farm Profile</small>
            </div>
          </div>
        </header>

        {renderContent()}

        <footer className="farmer-footer">
          WattWise AI · Your Personal Energy Intelligence Platform
        </footer>
      </main>
    </div>
  )
}

export default FarmerDashboard
