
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

function saveApplications(applications) {
  try {
    localStorage.setItem(
      APPLICATION_KEY,
      JSON.stringify(applications)
    )
    return true
  } catch {
    return false
  }
}

function AdminDashboard() {
  const navigate = useNavigate()

  const [applications, setApplications] = useState(loadApplications)
  const [activeFilter, setActiveFilter] = useState('All')
  const [search, setSearch] = useState('')
  const [notice, setNotice] = useState('')

  // Listen for changes in other browser tabs.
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

  // Application statistics.
  const totalApplications = applications.length

  const pendingApplications = applications.filter(
    app => app.status === 'Pending Review'
  ).length

  const approvedApplications = applications.filter(
    app => app.status === 'Approved'
  ).length

  const rejectedApplications = applications.filter(
    app => app.status === 'Rejected'
  ).length

  // Search and filter.
  const filteredApplications = useMemo(() => {
    return applications.filter(app => {
      const matchesFilter =
        activeFilter === 'All' ||
        app.status === activeFilter

      const reference = (
        app.reference || app.id || ''
      ).toLowerCase()

      const matchesSearch = reference.includes(
        search.trim().toLowerCase()
      )

      return matchesFilter && matchesSearch
    })
  }, [applications, activeFilter, search])

  // Approve or reject application.
  const updateStatus = (id, newStatus) => {
    const updatedApplications = applications.map(app => {
      if (app.id !== id) return app

      return {
        ...app,
        status: newStatus,
        reviewedAt: new Date().toISOString()
      }
    })

    if (!saveApplications(updatedApplications)) {
      setNotice('Could not save the application status.')
      return
    }

    setApplications(updatedApplications)

    setNotice(
      `Application ${id} has been ${newStatus.toLowerCase()}.`
    )
  }

  // Delete application.
  const deleteApplication = (id) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this demo application?'
    )

    if (!confirmed) return

    const updatedApplications = applications.filter(
      app => app.id !== id
    )

    if (!saveApplications(updatedApplications)) {
      setNotice('Could not delete the application.')
      return
    }

    setApplications(updatedApplications)
    setNotice('Demo application deleted successfully.')
  }

  // Refresh applications.
  const refreshApplications = () => {
    setApplications(loadApplications())
    setNotice('Application list refreshed.')
  }

  // Format date.
  const formatDate = (date) => {
    if (!date) return 'Not available'

    const parsedDate = new Date(date)

    if (Number.isNaN(parsedDate.getTime())) {
      return 'Invalid date'
    }

    return parsedDate.toLocaleString()
  }

  const clearNotice = () => {
    setNotice('')
  }

  // Open Government Dashboard.
  const openGovernmentDashboard = () => {
    navigate('/government-dashboard')
  }

  return (
    <div className="admin-page">

      {/* SIDEBAR */}
      <aside className="admin-sidebar">

        <div className="admin-brand">
          <span>⚡</span>
          <h2>
            WattWise <strong>AI</strong>
          </h2>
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
            className={`admin-nav-item ${
              activeFilter === 'All' ? 'active' : ''
            }`}
            onClick={() => {
              setActiveFilter('All')
              setSearch('')
            }}
          >
            <span>▦</span>
            Dashboard
          </button>

          <button
            className={`admin-nav-item ${
              activeFilter === 'Pending Review' ? 'active' : ''
            }`}
            onClick={() => setActiveFilter('Pending Review')}
          >
            <span>◷</span>
            Pending Applications
          </button>

          <button
            className={`admin-nav-item ${
              activeFilter === 'Approved' ? 'active' : ''
            }`}
            onClick={() => setActiveFilter('Approved')}
          >
            <span>✓</span>
            Approved
          </button>

          <button
            className={`admin-nav-item ${
              activeFilter === 'Rejected' ? 'active' : ''
            }`}
            onClick={() => setActiveFilter('Rejected')}
          >
            <span>✕</span>
            Rejected
          </button>

        </nav>

        <div className="admin-sidebar-bottom">
          <p>WattWise AI</p>

          <small>
            Understand. Optimize. Save. Sustain.
          </small>

          <button
            className="admin-back-button"
            onClick={() => navigate('/profiles')}
          >
            ← Back to Profiles
          </button>
        </div>

      </aside>

      {/* MAIN CONTENT */}
      <main className="admin-main">

        <header className="admin-header">

          <div>
            <span className="admin-eyebrow">
              ADMINISTRATION
            </span>

            <h1>Admin Dashboard</h1>

            <p>
              Manage Government Verification demo applications.
            </p>
          </div>

          <div className="admin-mode">
            <span className="admin-mode-dot"></span>
            DEMO MODE
          </div>

        </header>

        {/* SECURITY NOTICE */}
        <div className="admin-security-notice">
          <span>🛡️</span>

          <p>
            Demonstration only. Applications and approval statuses
            are stored in this browser. This is not secure government
            verification and does not provide real authorization.
          </p>
        </div>

        {/* STATISTICS */}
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

        {/* APPLICATION MANAGEMENT */}
        <section className="admin-applications">

          <div className="applications-heading">

            <div>
              <h2>Government Applications</h2>

              <p>
                Review and manage submitted demo applications.
              </p>
            </div>

            <button
              className="refresh-button"
              onClick={refreshApplications}
            >
              ↻ Refresh
            </button>

          </div>

          {/* NOTICE */}
          {notice && (
            <div className="admin-notice" role="status">
              {notice}

              <button
                onClick={clearNotice}
                aria-label="Close notice"
              >
                ×
              </button>
            </div>
          )}

          {/* SEARCH AND FILTER */}
          <div className="admin-toolbar">

            <input
              type="search"
              placeholder="Search by reference number..."
              value={search}
              onChange={event => setSearch(event.target.value)}
            />

            <select
              value={activeFilter}
              onChange={event => setActiveFilter(event.target.value)}
            >
              <option value="All">All Applications</option>
              <option value="Pending Review">Pending Review</option>
              <option value="Approved">Approved</option>
              <option value="Rejected">Rejected</option>
            </select>

          </div>

          {/* APPLICATION TABLE */}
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

                  filteredApplications.map(app => (

                    <tr key={app.id}>

                      <td>
                        <strong>
                          {app.reference || app.id}
                        </strong>
                      </td>

                      <td>
                        {formatDate(app.submittedAt)}
                      </td>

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
                              type="button"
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
                              type="button"
                              className="reject-button"
                              onClick={() =>
                                updateStatus(app.id, 'Rejected')
                              }
                            >
                              Reject
                            </button>
                          )}

                          {/* NEW GOVERNMENT DASHBOARD BUTTON */}
                          {app.status === 'Approved' && (
                            <button
                              type="button"
                              className="approve-button"
                              onClick={openGovernmentDashboard}
                              title="Open Government Dashboard and Maps"
                            >
                              🗺 Open Government Dashboard
                            </button>
                          )}

                          <button
                            type="button"
                            className="delete-button"
                            onClick={() =>
                              deleteApplication(app.id)
                            }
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
                        Submit a Government Verification demo
                        application to see its receipt here.
                      </p>

                    </td>
                  </tr>

                )}

              </tbody>

            </table>

          </div>

          <div className="admin-table-footer">
            Showing {filteredApplications.length} of{' '}
            {totalApplications} applications
          </div>

        </section>

        {/* PRIVACY INFORMATION */}
        <section className="admin-privacy-card">

          <span>🔐</span>

          <div>
            <h3>Privacy Protection</h3>

            <p>
              This demonstration stores only application references,
              submission dates and statuses. Applicant details and
              identity documents are not stored by this dashboard.
            </p>
          </div>

        </section>

      </main>

    </div>
  )
}

export default AdminDashboard
