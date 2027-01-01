
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import './GovernmentVerification.css'

const APPLICATION_KEY = 'ww-government-applications'

function readApplications() {
  try {
    const saved = JSON.parse(
      localStorage.getItem(APPLICATION_KEY) || '[]'
    )

    return Array.isArray(saved) ? saved : []
  } catch {
    return []
  }
}

function GovernmentVerification() {
  const navigate = useNavigate()

  const [formData, setFormData] = useState({
    fullName: '',
    department: '',
    designation: '',
    email: '',
    state: '',
    district: ''
  })

  const [document, setDocument] = useState(null)
  const [message, setMessage] = useState('')
  const [application, setApplication] = useState(
    () => readApplications().at(-1) || null
  )

  useEffect(() => {
    const syncApplication = () => {
      const applications = readApplications()
      setApplication(applications.at(-1) || null)
    }

    window.addEventListener('storage', syncApplication)

    return () => {
      window.removeEventListener('storage', syncApplication)
    }
  }, [])

  const handleChange = (event) => {
    const { name, value } = event.target

    setFormData((previousData) => ({
      ...previousData,
      [name]: value
    }))
  }

  const handleSubmit = (event) => {
    event.preventDefault()

    if (!document) {
      setMessage('Please select a supporting document.')
      return
    }

    const reference = `WW-GOV-${Date.now()
      .toString(36)
      .toUpperCase()}`

    const submittedApplication = {
      id: reference,
      reference,
      status: 'Pending Review',
      submittedAt: new Date().toISOString()
    }

    try {
      const existingApplications = readApplications()

      localStorage.setItem(
        APPLICATION_KEY,
        JSON.stringify([
          ...existingApplications,
          submittedApplication
        ])
      )

      setApplication(submittedApplication)
      setDocument(null)

      setFormData({
        fullName: '',
        department: '',
        designation: '',
        email: '',
        state: '',
        district: ''
      })

      setMessage('Your demo application has been submitted successfully.')
    } catch {
      setMessage('Could not save the demo application.')
    }
  }

  const startNewApplication = () => {
    setApplication(null)
    setMessage('')
    setDocument(null)
  }

  const isApproved = application?.status === 'Approved'

  return (
    <div className="government-verification-page">

      <header className="verification-header">
        <div className="verification-brand">
          <span className="brand-icon">⚡</span>
          <span>WattWise <strong>AI</strong></span>
        </div>

        <button
          className="back-button"
          type="button"
          onClick={() => navigate('/profiles')}
        >
          ← Back to Profiles
        </button>
      </header>

      <main className="verification-container">

        <section className="verification-intro">

          <span className="verification-tag">
            OFFICIAL ACCESS
          </span>

          <h1>
            Government Account
            <span> Verification</span>
          </h1>

          <p>
            Submit a demo verification application for WattWise AI.
          </p>

          <div className="security-panel">
            <div className="security-icon">🛡️</div>

            <h2>Secure Government Access</h2>

            <p>
              This is a front-end demonstration, not an actual
              identity verification service.
            </p>

            <div className="security-points">
              <p>✓ Demo application submission</p>
              <p>✓ Application reference tracking</p>
              <p>✓ Administrator review simulation</p>
              <p>✓ Government access requires approval</p>
            </div>
          </div>

          <div className="verification-note">
            <span>🔒</span>
            Use sample information only. Do not enter real government identifiers.
          </div>

        </section>

        <section className="verification-form-card">

          <div className="form-heading">
            <span>GOVERNMENT REGISTRATION</span>
            <h2>Verification Application</h2>
            <p>Demo application for administrator review.</p>
          </div>

          {application ? (

            <section className="verification-receipt" aria-live="polite">

              <span className="receipt-icon">✓</span>

              <p className="receipt-label">
                LOCAL DEMO RECEIPT
              </p>

              <h3>{application.status}</h3>

              <p>
                Reference: <strong>{application.reference}</strong>
              </p>

              <p>
                Recorded: {
                  new Date(application.submittedAt).toLocaleString()
                }
              </p>

              <p className="receipt-notice">
                This is a local demonstration. No real identity
                verification has occurred.
              </p>

              {isApproved ? (
                <button
                  className="verification-submit"
                  type="button"
                  onClick={() => navigate('/government-dashboard')}
                >
                  Open Government Dashboard →
                </button>
              ) : (
                <p className="verification-message" role="status">
                  Your application is waiting for administrator approval.
                  Government Dashboard access is not yet available.
                </p>
              )}

              <button
                className="verification-submit verification-secondary-submit"
                type="button"
                onClick={() => navigate('/admin-dashboard')}
              >
                Open Demo Admin Dashboard
              </button>

              <button
                className="verification-submit verification-secondary-submit"
                type="button"
                onClick={startNewApplication}
              >
                Start a New Demo Application
              </button>

            </section>

          ) : (

            <form onSubmit={handleSubmit}>

              <div className="verification-field">
                <label htmlFor="fullName">Full Name *</label>

                <input
                  id="fullName"
                  name="fullName"
                  value={formData.fullName}
                  onChange={handleChange}
                  placeholder="Enter sample full name"
                  required
                />
              </div>

              <div className="verification-field">
                <label htmlFor="department">
                  Government Department *
                </label>

                <input
                  id="department"
                  name="department"
                  value={formData.department}
                  onChange={handleChange}
                  placeholder="e.g. Energy Department"
                  required
                />
              </div>

              <div className="verification-field">
                <label htmlFor="designation">Designation *</label>

                <input
                  id="designation"
                  name="designation"
                  value={formData.designation}
                  onChange={handleChange}
                  placeholder="Enter sample designation"
                  required
                />
              </div>

              <div className="verification-field">
                <label htmlFor="email">Official Email Address *</label>

                <input
                  id="email"
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="demo@department.gov.in"
                  required
                />
              </div>

              <div className="verification-two-columns">

                <div className="verification-field">
                  <label htmlFor="state">State *</label>

                  <input
                    id="state"
                    name="state"
                    value={formData.state}
                    onChange={handleChange}
                    placeholder="Enter state"
                    required
                  />
                </div>

                <div className="verification-field">
                  <label htmlFor="district">District *</label>

                  <input
                    id="district"
                    name="district"
                    value={formData.district}
                    onChange={handleChange}
                    placeholder="Enter district"
                    required
                  />
                </div>

              </div>

              <div className="verification-field">

                <label htmlFor="governmentDocument">
                  Government ID / Supporting Document *
                </label>

                <input
                  id="governmentDocument"
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png"
                  onChange={(event) => {
                    const selectedFile = event.target.files?.[0]

                    if (!selectedFile) {
                      setDocument(null)
                      return
                    }

                    const allowedTypes = [
                      'application/pdf',
                      'image/jpeg',
                      'image/png'
                    ]

                    const allowedExtensions =
                      /\.(pdf|jpe?g|png)$/i

                    if (
                      !allowedTypes.includes(selectedFile.type) &&
                      !allowedExtensions.test(selectedFile.name)
                    ) {
                      setDocument(null)
                      setMessage('Upload only PDF, JPG or PNG files.')
                      event.target.value = ''
                      return
                    }

                    if (selectedFile.size > 5 * 1024 * 1024) {
                      setDocument(null)
                      setMessage('File size must be less than 5 MB.')
                      event.target.value = ''
                      return
                    }

                    setDocument(selectedFile)
                    setMessage('')
                  }}
                  required
                />

                <small>
                  Accepted: PDF, JPG, PNG. Maximum size: 5 MB.
                  This demo does not upload or store the file.
                </small>

                {document && (
                  <p className="selected-document">
                    Selected: {document.name}
                  </p>
                )}

              </div>

              <button
                className="verification-submit"
                type="submit"
              >
                Submit Demo Application →
              </button>

              {message && (
                <div className="verification-message" role="status">
                  {message}
                </div>
              )}

            </form>

          )}

          <div className="verification-footer">
            <span>WattWise AI</span>
            <span>Understand. Optimize. Save. Sustain.</span>
          </div>

        </section>

      </main>
    </div>
  )
}

export default GovernmentVerification
