
import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import './AdminDashboard.css'

const APPLICATION_KEY = 'ww-government-applications'

function loadApplications() {
  try {
    const saved = JSON.parse(
      localStorage.getItem(APPLICATION_KEY) || '[]'
    )

    return Array.isArray(saved) ? saved : []
  } catch {
    return []
  }
}

function AdminDashboard() {
  const navigate = useNavigate()

  const [applications, setApplications] = useState(loadApplications)
  const [activeFilter, setActiveFilter] = useState('All')
  const [search, setSearch] = useState('')
  const [notice, setNotice] = useState('')

  // Save application changes to Local Storage.
  useEffect(() => {
    try {
      localStorage.setItem(
        APPLICATION_KEY,
        JSON.stringify(applications)
      )
    } catch {
      console.error('Could not save demo application changes in this browser.')
    }
  }, [applications])

  // Refresh when another browser tab changes the applications.
  useEffect(() => {
    const handleStorageChange = (event) => {
      if (event.key === APPLICATION_KEY) {
        setApplications(loadApplications())
      }
    }

    window.addEventListener('storage', handleStorageChange)

    return () => {
      window.removeEventListener('storage', handleStorageChange)
    }
  }, [])

  const totalApplications = applications.length

  const pendingApplications = applications.filter(
    (app) => app.status === 'Pending Review'
  ).length

  const approvedApplications = applications.filter(
    (app) => app.status === 'Approved'
  ).length

  const rejectedApplications = applications.filter(
    (app) => app.status === 'Rejected'
  ).length

  const filteredApplications = useMemo(() => {
    return applications.filter((app) => {
      const matchesFilter =
        activeFilter === 'All' || app.status === activeFilter

      const matchesSearch =
        (app.reference || '')
          .toLowerCase()
          .includes(search.toLowerCase())

      return matchesFilter && matchesSearch
    })
  }, [applications, activeFilter, search])

  const updateStatus = (id, newStatus) => {
    setApplications((previousApplications) =>
      previousApplications.map((app) =>
        app.id === id
          ? {
              ...app,
              status: newStatus,
              reviewedAt: new Date().toISOString()
            }
          : app
      )
    )

    setNotice(`Application status updated to ${newStatus}.`)
  }

  const deleteApplication = (id) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this demo application receipt?'
    )

    if (!confirmed) return

    setApplications((previousApplications) =>
      previousApplications.filter((app) => app.id !== id)
    )

    setNotice('Demo application receipt deleted.')
  }

  const clearNotice = () => {
    setNotice('')
  }

  const formatDate = (date) => {
    if (!date) return 'Not available'

    const parsedDate = new Date(date)

    if (Number.isNaN(parsedDate.getTime())) {
      return 'Invalid date'
    }

    return parsedDate.toLocaleString()
  }

  return (
    <div className="admin-page">

      {/* Sidebar */}
      <aside className="admin-sidebar">
        <div className="admin-brand">
          <span>⚡</span>
          <h2>WattWise <strong>AI</strong></h2>
        </div>

        <div className="admin-profile">
          <div className="admin-avatar">A</div>
          <div>
            <h3>Demo Administrator</h3>
            <p>Demo Mode</p>
          </div>
        </div>

        <nav className="admin-navigation">
          <button
            className={`admin-nav-item ${activeFilter === 'All' ? 'active' : ''}`}
            onClick={() => {
              setActiveFilter('All')
              setSearch('')
            }}
          >
            <span>▦</span>
            Dashboard
          </button>

          <button
            className={`admin-nav-item ${activeFilter === 'Pending Review' ? 'active' : ''}`}
            onClick={() => setActiveFilter('Pending Review')}
          >
            <span>◷</span>
            Pending Applications
          </button>

          <button
            className={`admin-nav-item ${activeFilter === 'Approved' ? 'active' : ''}`}
            onClick={() => setActiveFilter('Approved')}
          >
            <span>✓</span>
            Approved
          </button>

          <button
            className={`admin-nav-item ${activeFilter === 'Rejected' ? 'active' : ''}`}
            onClick={() => setActiveFilter('Rejected')}
          >
            <span>✕</span>
            Rejected
          </button>
        </nav>

        <div className="admin-sidebar-bottom">
          <p>WattWise AI</p>
          <small>Understand. Optimize. Save. Sustain.</small>

          <button
            className="admin-back-button"
            onClick={() => navigate('/profiles')}
          >
            ← Back to Profiles
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="admin-main">

        <header className="admin-header">
          <div>
            <span className="admin-eyebrow">ADMINISTRATION</span>
            <h1>Admin Dashboard</h1>
            <p>Manage government demo application receipts.</p>
          </div>

          <div className="admin-mode">
            <span className="admin-mode-dot"></span>
            DEMO MODE
          </div>
        </header>

        <div className="admin-security-notice">
          <span>🛡️</span>
          <p>
            Demo only. These records are stored in this browser and are
            not secure or suitable for real government verification.
            Approving a receipt does not grant government access.
          </p>
        </div>

        {/* Statistics */}
        <section className="admin-stats">

          <div className="admin-stat-card">
            <span className="stat-icon">▦</span>
            <p>Total Applications</p>
            <h2>{totalApplications}</h2>
          </div>

          <div className="admin-stat-card">
            <span className="stat-icon pending-icon">◷</span>
            <p>Pending Review</p>
            <h2>{pendingApplications}</h2>
          </div>

          <div className="admin-stat-card">
            <span className="stat-icon approved-icon">✓</span>
            <p>Approved</p>
            <h2>{approvedApplications}</h2>
          </div>

          <div className="admin-stat-card">
            <span className="stat-icon rejected-icon">✕</span>
            <p>Rejected</p>
            <h2>{rejectedApplications}</h2>
          </div>

        </section>

        {/* Applications */}
        <section className="admin-applications">

          <div className="applications-heading">
            <div>
              <h2>Government Applications</h2>
              <p>View and manage submitted demo receipts.</p>
            </div>

            <button
              className="refresh-button"
              onClick={() => {
                setApplications(loadApplications())
                setNotice('Application list refreshed.')
              }}
            >
              ↻ Refresh
            </button>
          </div>

          {notice && (
            <div className="admin-notice" role="status">
              {notice}
              <button onClick={clearNotice} aria-label="Close notice">
                ×
              </button>
            </div>
          )}

          {/* Search and Filter */}
          <div className="admin-toolbar">
            <input
              type="search"
              placeholder="Search by reference number..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />

            <select
              value={activeFilter}
              onChange={(event) => setActiveFilter(event.target.value)}
            >
              <option value="All">All Applications</option>
              <option value="Pending Review">Pending Review</option>
              <option value="Approved">Approved</option>
              <option value="Rejected">Rejected</option>
            </select>
          </div>

          {/* Table */}
          <div className="admin-table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Reference Number</th>
                  <th>Submitted Date</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredApplications.length > 0 ? (
                  filteredApplications.map((app) => (
                    <tr key={app.id}>
                      <td>
                        <strong>{app.reference || app.id}</strong>
                      </td>

                      <td>{formatDate(app.submittedAt)}</td>

                      <td>
                        <span
                          className={`application-status ${
                            app.status === 'Approved'
                              ? 'status-approved'
                              : app.status === 'Rejected'
                                ? 'status-rejected'
                                : 'status-pending'
                          }`}
                        >
                          {app.status}
                        </span>
                      </td>

                      <td>
                        <div className="admin-actions">
                          {app.status !== 'Approved' && (
                            <button
                              className="approve-button"
                              onClick={() =>
                                updateStatus(app.id, 'Approved')
                              }
                            >
                              Approve
                            </button>
                          )}

                          {app.status !== 'Rejected' && (
                            <button
                              className="reject-button"
                              onClick={() =>
                                updateStatus(app.id, 'Rejected')
                              }
                            >
                              Reject
                            </button>
                          )}

                          <button
                            className="delete-button"
                            onClick={() => deleteApplication(app.id)}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="4" className="admin-empty">
                      <span>📂</span>
                      <h3>No applications found</h3>
                      <p>
                        Submit a demo Government Verification application
                        to see its receipt here.
                      </p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="admin-table-footer">
            Showing {filteredApplications.length} of {totalApplications}
            {' '}applications
          </div>

        </section>

        {/* Privacy Information */}
        <section className="admin-privacy-card">
          <span>🔐</span>
          <div>
            <h3>Privacy Protection</h3>
            <p>
              This dashboard displays only reference numbers, submission
              dates and demo statuses. Applicant names, emails and identity
              documents are not stored or displayed.
            </p>
          </div>
        </section>

      </main>
    </div>
  )
}

export default AdminDashboard
