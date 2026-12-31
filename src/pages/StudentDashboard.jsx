
import { useEffect, useMemo, useState } from 'react'
import { validateApplianceWattage } from '../utils/applianceValidation'
import './StudentDashboard.css'

function StudentDashboard() {
  const [language, setLanguage] = useState('en')
  const [devices, setDevices] = useState(() => {
    try {
      const savedDevices = localStorage.getItem('wattwise-devices')
      return savedDevices ? JSON.parse(savedDevices) : []
    } catch {
      return []
    }
  })

  const [showAddForm, setShowAddForm] = useState(false)
  const [wattageWarning, setWattageWarning] = useState(null)
  const [pendingDevice, setPendingDevice] = useState(null)
  const [formError, setFormError] = useState('')

  const [tariff, setTariff] = useState(() => {
    const savedTariff = Number(localStorage.getItem('wattwise-tariff'))
    return savedTariff > 0 ? savedTariff : 8
  })

  const [assistantMessage, setAssistantMessage] = useState('')
  const [assistantChat, setAssistantChat] = useState([])

  const [formData, setFormData] = useState({
    name: '',
    category: 'Study Equipment',
    quantity: '1',
    model: '',
    capacity: '',
    location: '',
    wattage: '',
    usageHours: '',
    wattageMethod: 'manual'
  })

  const translations = {
    en: {
      welcome: 'Welcome, Student!',
      subtitle: 'Your personal energy overview',
      devices: 'My Devices',
      assistant: 'AI Energy Assistant',
      suggestions: 'Energy Saving Tips',
      add: '+ Add Device',
      name: 'Device Name',
      category: 'Device Category',
      quantity: 'Quantity',
      model: 'Brand / Model (Optional)',
      capacity: 'Capacity (Optional)',
      location: 'Location (Optional)',
      wattage: 'Wattage (Watts)',
      usage: 'Daily Usage Hours',
      knowWatts: 'I know the wattage',
      estimateWatts: 'I do not know - AI estimation needed',
      save: 'Save Device',
      cancel: 'Cancel',
      noDevices: 'No devices added yet.',
      emptyText: 'Click Add Device to add your first device.',
      pending: 'AI estimate needed',
      delete: 'Delete',
      devicePlaceholder: 'e.g. Laptop, Fan, Mobile Charger',
      tipsText: 'Switch off unused lights and chargers to avoid unnecessary electricity consumption.',
      assistantText: 'Your energy assistant will help you understand electricity usage and reduce unnecessary consumption.',
      overview: 'Overview',
      home: 'Back to Home',
      studentPanel: 'STUDENT PANEL'
    },

    mr: {
      welcome: 'स्वागत आहे, विद्यार्थी!',
      subtitle: 'तुमचा वैयक्तिक ऊर्जा आढावा',
      devices: 'माझी उपकरणे',
      assistant: 'AI ऊर्जा सहाय्यक',
      suggestions: 'वीज बचतीच्या टिप्स',
      add: '+ उपकरण जोडा',
      name: 'उपकरणाचे नाव',
      category: 'उपकरणाचा प्रकार',
      quantity: 'संख्या',
      model: 'ब्रँड / मॉडेल (ऐच्छिक)',
      capacity: 'क्षमता (ऐच्छिक)',
      location: 'ठिकाण (ऐच्छिक)',
      wattage: 'वॅटेज (वॅट)',
      usage: 'दररोज वापराचे तास',
      knowWatts: 'मला वॅटेज माहीत आहे',
      estimateWatts: 'मला माहीत नाही - AI अंदाज आवश्यक',
      save: 'उपकरण जतन करा',
      cancel: 'रद्द करा',
      noDevices: 'अजून कोणतेही उपकरण जोडलेले नाही.',
      emptyText: 'पहिले उपकरण जोडण्यासाठी उपकरण जोडा निवडा.',
      pending: 'AI अंदाज आवश्यक',
      delete: 'काढून टाका',
      devicePlaceholder: 'उदा. लॅपटॉप, पंखा, मोबाईल चार्जर',
      tipsText: 'वापरात नसलेले दिवे आणि चार्जर बंद ठेवा.',
      assistantText: 'वीज वापर समजून घेण्यासाठी आणि वीज बचतीसाठी AI सहाय्यक मदत करेल.',
      overview: 'आढावा',
      home: 'मुख्यपृष्ठावर जा',
      studentPanel: 'विद्यार्थी विभाग'
    },

    hi: {
      welcome: 'स्वागत है, विद्यार्थी!',
      subtitle: 'आपका व्यक्तिगत ऊर्जा विवरण',
      devices: 'मेरे उपकरण',
      assistant: 'AI ऊर्जा सहायक',
      suggestions: 'बिजली बचाने के सुझाव',
      add: '+ उपकरण जोड़ें',
      name: 'उपकरण का नाम',
      category: 'उपकरण की श्रेणी',
      quantity: 'संख्या',
      model: 'ब्रांड / मॉडल (वैकल्पिक)',
      capacity: 'क्षमता (वैकल्पिक)',
      location: 'स्थान (वैकल्पिक)',
      wattage: 'वाटेज (वाट)',
      usage: 'दैनिक उपयोग के घंटे',
      knowWatts: 'मुझे वाटेज पता है',
      estimateWatts: 'मुझे नहीं पता - AI अनुमान चाहिए',
      save: 'उपकरण सेव करें',
      cancel: 'रद्द करें',
      noDevices: 'अभी तक कोई उपकरण नहीं जोड़ा गया है।',
      emptyText: 'अपना पहला उपकरण जोड़ने के लिए उपकरण जोड़ें पर क्लिक करें।',
      pending: 'AI अनुमान आवश्यक',
      delete: 'हटाएं',
      devicePlaceholder: 'जैसे लैपटॉप, पंखा, मोबाइल चार्जर',
      tipsText: 'अनावश्यक बिजली खपत से बचने के लिए उपयोग में न होने वाली लाइट और चार्जर बंद रखें।',
      assistantText: 'AI सहायक बिजली की खपत समझने और बचत करने में मदद करेगा।',
      overview: 'अवलोकन',
      home: 'होम पर वापस जाएं',
      studentPanel: 'विद्यार्थी पैनल'
    }
  }

  const t = translations[language]

  useEffect(() => {
    localStorage.setItem('wattwise-devices', JSON.stringify(devices))
  }, [devices])

  useEffect(() => {
    localStorage.setItem('wattwise-tariff', String(tariff))
  }, [tariff])

  // Estimate wattage when the user does not know the device wattage.
  const estimateDeviceWattage = (device) => {
    const description =
      `${device.name} ${device.model} ${device.category}`.toLowerCase()

    const estimates = [
      { words: ['air conditioner', 'ac', 'cooler'], watts: 1500 },
      { words: ['refrigerator', 'fridge'], watts: 150 },
      { words: ['washing machine'], watts: 500 },
      { words: ['television', 'tv', 'monitor'], watts: 100 },
      { words: ['laptop', 'computer'], watts: 65 },
      { words: ['desktop'], watts: 300 },
      { words: ['fan'], watts: 75 },
      { words: ['water heater', 'geyser'], watts: 2000 },
      { words: ['heater'], watts: 1500 },
      { words: ['microwave'], watts: 1200 },
      { words: ['induction'], watts: 1800 },
      { words: ['printer'], watts: 300 },
      { words: ['phone', 'mobile', 'charger'], watts: 20 },
      { words: ['light', 'bulb', 'lamp'], watts: 15 },
      { words: ['router', 'wifi'], watts: 12 }
    ]

    const match = estimates.find((estimate) =>
      estimate.words.some((word) => description.includes(word))
    )

    if (match) return match.watts
    if (device.category === 'Entertainment') return 100
    if (device.category === 'Study Equipment') return 50

    return 40
  }

  // Calculate daily and monthly energy consumption.
  const energySummary = useMemo(() => {
    const calculableDevices = devices.filter(
      (device) => device.wattage > 0 && device.usageHours > 0
    )

    const dailyKWh = calculableDevices.reduce(
      (total, device) =>
        total +
        (device.wattage * device.quantity * device.usageHours) / 1000,
      0
    )

    const monthlyKWh = dailyKWh * 30
    const monthlyCost = monthlyKWh * tariff

    return {
      calculableDevices,
      dailyKWh,
      monthlyKWh,
      monthlyCost,
      missingUsageCount: devices.filter(
        (device) =>
          device.wattage > 0 &&
          (!device.usageHours || device.usageHours <= 0)
      ).length
    }
  }, [devices, tariff])

  const handleInputChange = (event) => {
    const { name, value } = event.target

    setFormData((previous) => ({
      ...previous,
      [name]: value
    }))

    setFormError('')
    setWattageWarning(null)
    setPendingDevice(null)
  }

  // Reset the add-device form.
  const resetDeviceForm = () => {
    setFormData({
      name: '',
      category: 'Study Equipment',
      quantity: '1',
      model: '',
      capacity: '',
      location: '',
      wattage: '',
      usageHours: '',
      wattageMethod: 'manual'
    })

    setWattageWarning(null)
    setPendingDevice(null)
    setFormError('')
    setShowAddForm(false)
  }

  // Save a device after the user confirms a warning.
  const savePendingDevice = () => {
    if (!pendingDevice) return

    setDevices((previous) => [...previous, pendingDevice])
    resetDeviceForm()
  }

  // Validate the device and its wattage before saving.
  const handleAddDevice = (event) => {
    event.preventDefault()

    const quantity = Number(formData.quantity)
    const usageHours = Number(formData.usageHours)
    const manualWattage = Number(formData.wattage)

    if (!formData.name.trim()) {
      setFormError('Please enter a device name.')
      return
    }

    if (!Number.isFinite(quantity) || quantity < 1) {
      setFormError('Quantity must be at least 1.')
      return
    }

    if (
      !Number.isFinite(usageHours) ||
      usageHours <= 0 ||
      usageHours > 24
    ) {
      setFormError(
        'Daily usage must be greater than 0 and no more than 24 hours.'
      )
      return
    }

    if (
      formData.wattageMethod === 'manual' &&
      (!Number.isFinite(manualWattage) || manualWattage <= 0)
    ) {
      setFormError('Please enter a valid wattage greater than 0.')
      return
    }

    const shouldEstimate = formData.wattageMethod === 'estimate'

    const finalWattage = shouldEstimate
      ? estimateDeviceWattage({
          name: formData.name,
          model: formData.model,
          category: formData.category
        })
      : manualWattage

    const newDevice = {
      id: Date.now(),
      name: formData.name.trim(),
      category: formData.category,
      quantity,
      model: formData.model.trim(),
      capacity: formData.capacity.trim(),
      location: formData.location.trim(),
      wattage: finalWattage,
      usageHours,
      wattageStatus: shouldEstimate ? 'estimated' : 'manual'
    }

    // Check both manually entered and estimated wattage values.
    const validation = validateApplianceWattage({
      applianceName: formData.name,
      wattage: finalWattage
    })

    if (validation.status === 'invalid') {
      setFormError(
        validation.message || 'Please check the wattage value.'
      )
      return
    }

    // Ask for confirmation if the wattage is unusual or unknown.
    if (
      validation.status === 'warning' ||
      validation.status === 'needs_review'
    ) {
      setPendingDevice(newDevice)
      setWattageWarning(validation)
      setFormError('')
      return
    }

    // Save directly when the wattage is within the estimated range.
    setDevices((previous) => [...previous, newDevice])
    resetDeviceForm()
  }

  const handleDeleteDevice = (deviceId) => {
    setDevices((previous) =>
      previous.filter((device) => device.id !== deviceId)
    )
  }

  const handleUpdateDevice = (deviceId, field, value) => {
    const numericValue = Number(value)

    setDevices((previous) =>
      previous.map((device) =>
        device.id === deviceId
          ? {
              ...device,
              [field]:
                field === 'usageHours'
                  ? numericValue > 0 && numericValue <= 24
                    ? numericValue
                    : ''
                  : numericValue > 0
                    ? numericValue
                    : ''
            }
          : device
      )
    )
  }

  // Student AI assistant demonstration.
  const handleAssistantSubmit = (event) => {
    event.preventDefault()

    const question = assistantMessage.trim()
    if (!question) return

    let response
    const lowerQuestion = question.toLowerCase()

    const deviceConsumers = devices
      .filter((device) => device.wattage > 0 && device.usageHours > 0)
      .map((device) => ({
        name: device.name,
        dailyKWh:
          (device.wattage * device.quantity * device.usageHours) / 1000
      }))
      .sort((first, second) => second.dailyKWh - first.dailyKWh)

    if (devices.length === 0) {
      response =
        language === 'mr'
          ? 'सुरुवात करण्यासाठी उपकरण जोडा. वॅटेज आणि रोजचे वापराचे तास भरल्यास मी ऊर्जा अंदाज देऊ शकतो.'
          : language === 'hi'
            ? 'शुरू करने के लिए एक उपकरण जोड़ें। वाट और दैनिक उपयोग घंटे भरने पर मैं ऊर्जा अनुमान दे सकता हूं।'
            : 'Add a device first. When wattage and daily usage hours are provided, I can calculate energy usage.'
    } else if (
      lowerQuestion.includes('cost') ||
      lowerQuestion.includes('bill') ||
      lowerQuestion.includes('किंमत') ||
      lowerQuestion.includes('बिल')
    ) {
      response =
        language === 'mr'
          ? `सध्याचा अंदाजे मासिक बिल ₹${energySummary.monthlyCost.toFixed(2)} आहे (₹${tariff}/kWh दराने).`
          : language === 'hi'
            ? `वर्तमान अनुमानित मासिक बिल ₹${energySummary.monthlyCost.toFixed(2)} है (₹${tariff}/kWh)।`
            : `Your estimated monthly bill is ₹${energySummary.monthlyCost.toFixed(2)} at ₹${tariff} per kWh.`
    } else if (
      lowerQuestion.includes('which') ||
      lowerQuestion.includes('most') ||
      lowerQuestion.includes('highest') ||
      lowerQuestion.includes('जास्त') ||
      lowerQuestion.includes('सबसे')
    ) {
      const topConsumer = deviceConsumers[0]

      response = topConsumer
        ? language === 'mr'
          ? `${topConsumer.name} सर्वाधिक ऊर्जा वापरणारे उपकरण आहे — सुमारे ${topConsumer.dailyKWh.toFixed(2)} kWh रोज.`
          : language === 'hi'
            ? `${topConsumer.name} सबसे अधिक ऊर्जा उपयोग करने वाला उपकरण है — लगभग ${topConsumer.dailyKWh.toFixed(2)} kWh प्रति दिन।`
            : `${topConsumer.name} is your highest-use device, consuming about ${topConsumer.dailyKWh.toFixed(2)} kWh per day.`
        : 'Add daily usage hours to your devices to identify the highest consumer.'
    } else if (
      lowerQuestion.includes('save') ||
      lowerQuestion.includes('reduce') ||
      lowerQuestion.includes('tip') ||
      lowerQuestion.includes('बचत') ||
      lowerQuestion.includes('टिप')
    ) {
      response =
        language === 'mr'
          ? 'उपकरण वापरात नसताना बंद करा, LED दिवे वापरा, आणि AC चे तापमान 24°C ठेवा.'
          : language === 'hi'
            ? 'उपयोग में न होने पर उपकरण बंद करें, LED लाइटें अपनाएं और AC को 24°C पर रखें।'
            : 'Switch off idle devices, use LED lighting, and keep air-conditioner temperature around 24°C.'
    } else {
      response =
        language === 'mr'
          ? `सध्याचा अंदाज: रोज ${energySummary.dailyKWh.toFixed(2)} kWh, महिन्याला ${energySummary.monthlyKWh.toFixed(2)} kWh. अधिक मदतीसाठी बिल, जास्त वापर किंवा बचत विषयी विचारा.`
          : language === 'hi'
            ? `वर्तमान अनुमान: प्रतिदिन ${energySummary.dailyKWh.toFixed(2)} kWh, प्रति माह ${energySummary.monthlyKWh.toFixed(2)} kWh। बिल, अधिकतम उपयोग या बचत के बारे में पूछें।`
            : `Current estimate: ${energySummary.dailyKWh.toFixed(2)} kWh daily and ${energySummary.monthlyKWh.toFixed(2)} kWh monthly. Ask about cost, highest usage, or saving tips.`
    }

    setAssistantChat((previous) => [
      ...previous,
      { role: 'user', text: question },
      { role: 'assistant', text: response }
    ])

    setAssistantMessage('')
  }

  return (
    <div className="student-dashboard">
      <aside className="student-sidebar">
        <h2>WattWise <span>AI</span></h2>

        <p className="sidebar-label">{t.studentPanel}</p>

        <a href="#overview">{t.overview}</a>
        <a href="#devices">{t.devices}</a>
        <a href="#assistant">{t.assistant}</a>
        <a href="#tips">{t.suggestions}</a>

        <div className="sidebar-bottom">
          <span>🎓 Student Profile</span>
          <a href="/">{t.home}</a>
        </div>
      </aside>

      <main className="student-main">
        <header className="student-header">
          <div>
            <h1>{t.welcome}</h1>
            <p>{t.subtitle}</p>
          </div>

          <select
            value={language}
            onChange={(event) => setLanguage(event.target.value)}
            aria-label="Select language"
          >
            <option value="en">English</option>
            <option value="mr">मराठी</option>
            <option value="hi">हिन्दी</option>
          </select>
        </header>

        {/* LIVE ENERGY STATISTICS */}
        <section className="student-stats" id="overview">
          <div className="student-stat-card">
            <span>🔌</span>
            <p>{t.devices}</p>
            <h2>{devices.length}</h2>
            <small>Added devices</small>
          </div>

          <div className="student-stat-card">
            <span>⚡</span>
            <p>Daily Consumption</p>
            <h2>{energySummary.dailyKWh.toFixed(2)} kWh</h2>
            <small>
              {energySummary.missingUsageCount > 0
                ? `${energySummary.missingUsageCount} device(s) need usage hours`
                : 'Based on saved device usage'}
            </small>
          </div>

          <div className="student-stat-card">
            <span>📊</span>
            <p>Monthly Consumption</p>
            <h2>{energySummary.monthlyKWh.toFixed(2)} kWh</h2>
            <small>30-day estimate</small>
          </div>

          <div className="student-stat-card">
            <span>₹</span>
            <p>Estimated Monthly Bill</p>
            <h2>₹{energySummary.monthlyCost.toFixed(2)}</h2>
            <small>
              ₹
              <input
                className="tariff-input"
                type="number"
                min="0.1"
                step="0.1"
                value={tariff}
                onChange={(event) =>
                  setTariff(Math.max(0.1, Number(event.target.value) || 0.1))
                }
                aria-label="Electricity tariff per kWh"
              />
              / kWh
            </small>
          </div>
        </section>

        {/* MY DEVICES */}
        <section className="student-section" id="devices">
          <div className="student-section-heading">
            <h2>{t.devices}</h2>

            <button
              onClick={() => {
                setShowAddForm((previous) => !previous)
                setWattageWarning(null)
                setPendingDevice(null)
                setFormError('')
              }}
            >
              {t.add}
            </button>
          </div>

          {showAddForm && (
            <form
              className="add-device-form"
              onSubmit={handleAddDevice}
            >
              <h2>{t.add}</h2>

              {formError && (
                <p className="device-pending" role="alert">
                  {formError}
                </p>
              )}

              {/* WATTAGE VALIDATION WARNING */}
              {wattageWarning && (
                <div className="estimate-notice" role="alert">
                  <strong>⚠ Wattage check</strong>
                  <p>{wattageWarning.message}</p>

                  {wattageWarning.range && (
                    <p>
                      Suggested range: {wattageWarning.range.min} W –{' '}
                      {wattageWarning.range.max} W
                    </p>
                  )}

                  {wattageWarning.source && (
                    <small>Reference: {wattageWarning.source}</small>
                  )}

                  <div className="device-form-buttons">
                    <button type="button" onClick={savePendingDevice}>
                      Confirm and Save Anyway
                    </button>

                    <button
                      type="button"
                      className="cancel-device-button"
                      onClick={() => {
                        setWattageWarning(null)
                        setPendingDevice(null)
                      }}
                    >
                      Go Back and Correct
                    </button>
                  </div>
                </div>
              )}

              <label>{t.name}</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                placeholder={t.devicePlaceholder}
                required
              />

              <label>{t.category}</label>
              <select
                name="category"
                value={formData.category}
                onChange={handleInputChange}
              >
                <option>Study Equipment</option>
                <option>Common Device</option>
                <option>Entertainment</option>
                <option>Other</option>
              </select>

              <label>{t.quantity}</label>
              <input
                type="number"
                name="quantity"
                min="1"
                value={formData.quantity}
                onChange={handleInputChange}
                required
              />

              <label>{t.model}</label>
              <input
                type="text"
                name="model"
                value={formData.model}
                onChange={handleInputChange}
                placeholder="Enter brand or model"
              />

              <label>{t.capacity}</label>
              <input
                type="text"
                name="capacity"
                value={formData.capacity}
                onChange={handleInputChange}
                placeholder="Example: 1.5 ton, 1 HP"
              />

              <label>{t.location}</label>
              <input
                type="text"
                name="location"
                value={formData.location}
                onChange={handleInputChange}
                placeholder="Example: Study room"
              />

              <label>{t.usage}</label>
              <input
                type="number"
                name="usageHours"
                min="0.1"
                max="24"
                step="0.5"
                value={formData.usageHours}
                onChange={handleInputChange}
                placeholder="Hours per day"
                required
              />

              <div className="wattage-choice">
                <h3>{t.wattage}</h3>

                <label className="wattage-option">
                  <input
                    type="radio"
                    name="wattageMethod"
                    value="manual"
                    checked={formData.wattageMethod === 'manual'}
                    onChange={handleInputChange}
                  />
                  {t.knowWatts}
                </label>

                <label className="wattage-option">
                  <input
                    type="radio"
                    name="wattageMethod"
                    value="estimate"
                    checked={formData.wattageMethod === 'estimate'}
                    onChange={handleInputChange}
                  />
                  {t.estimateWatts}
                </label>

                {formData.wattageMethod === 'manual' && (
                  <input
                    type="number"
                    name="wattage"
                    min="0.1"
                    step="0.1"
                    value={formData.wattage}
                    onChange={handleInputChange}
                    placeholder="Enter rated watts (W)"
                    required
                  />
                )}

                {formData.wattageMethod === 'estimate' && (
                  <p className="estimate-notice">
                    WattWise AI will estimate the wattage from the device name,
                    model, and category. Usage hours are still required for
                    consumption calculations.
                  </p>
                )}
              </div>

              <div className="device-form-buttons">
                <button type="submit">{t.save}</button>

                <button
                  type="button"
                  className="cancel-device-button"
                  onClick={resetDeviceForm}
                >
                  {t.cancel}
                </button>
              </div>
            </form>
          )}

          <div className="student-device-grid">
            {devices.length === 0 ? (
              <div className="empty-device-message">
                <span>🔌</span>
                <h3>{t.noDevices}</h3>
                <p>{t.emptyText}</p>
              </div>
            ) : (
              devices.map((device) => (
                <div className="student-device-card" key={device.id}>
                  <span>🔌</span>
                  <h3>{device.name}</h3>

                  <p>Quantity: {device.quantity}</p>

                  {device.wattage !== null ? (
                    <p className="device-wattage">
                      {device.wattage} W
                      {device.wattageStatus === 'estimated' &&
                        ' (AI estimate)'}
                    </p>
                  ) : (
                    <p className="device-pending">{t.pending}</p>
                  )}

                  <div className="device-calculation-fields">
                    <label>
                      Wattage (W)
                      <input
                        type="number"
                        min="0.1"
                        step="0.1"
                        value={device.wattage || ''}
                        onChange={(event) =>
                          handleUpdateDevice(
                            device.id,
                            'wattage',
                            event.target.value
                          )
                        }
                      />
                    </label>

                    <label>
                      Hours/day
                      <input
                        type="number"
                        min="0.1"
                        max="24"
                        step="0.5"
                        value={device.usageHours || ''}
                        onChange={(event) =>
                          handleUpdateDevice(
                            device.id,
                            'usageHours',
                            event.target.value
                          )
                        }
                      />
                    </label>
                  </div>

                  {device.usageHours && device.wattage ? (
                    <p className="device-usage">
                      {(
                        (device.quantity *
                          device.usageHours *
                          device.wattage) /
                        1000
                      ).toFixed(2)}{' '}
                      kWh/day
                    </p>
                  ) : (
                    <p className="device-pending">
                      Enter wattage and daily usage to calculate
                    </p>
                  )}

                  {device.model && <small>{device.model}</small>}
                  {device.location && <small>{device.location}</small>}

                  <button
                    className="delete-device-button"
                    onClick={() => handleDeleteDevice(device.id)}
                  >
                    {t.delete}
                  </button>
                </div>
              ))
            )}
          </div>
        </section>

        {/* AI ASSISTANT AND ENERGY TIPS */}
        <section className="student-bottom-grid">
          <div className="student-info-card" id="assistant">
            <span>🤖</span>
            <h2>{t.assistant}</h2>
            <p>{t.assistantText}</p>

            <div className="assistant-chat" aria-live="polite">
              {assistantChat.map((message, index) => (
                <div
                  className={`assistant-message ${message.role}`}
                  key={`${message.role}-${index}`}
                >
                  {message.text}
                </div>
              ))}
            </div>

            <form
              className="assistant-form"
              onSubmit={handleAssistantSubmit}
            >
              <input
                type="text"
                value={assistantMessage}
                onChange={(event) =>
                  setAssistantMessage(event.target.value)
                }
                placeholder={
                  language === 'mr'
                    ? 'उदा. माझे मासिक बिल किती?'
                    : language === 'hi'
                      ? 'जैसे मेरा मासिक बिल कितना है?'
                      : 'Ask: What is my monthly bill?'
                }
              />

              <button type="submit">Send</button>
            </form>
          </div>

          <div className="student-info-card" id="tips">
            <span>🌱</span>
            <h2>{t.suggestions}</h2>
            <p>{t.tipsText}</p>
          </div>
        </section>

        <footer className="student-footer">
          WattWise AI | Your Personal Energy Intelligence Platform
        </footer>
      </main>
    </div>
  )
}

export default StudentDashboard
