
import { Routes, Route, Link } from 'react-router-dom'

// Main Pages
import Home from './pages/Home'
import Login from './pages/Login'
import Register from './pages/Register'
import ProfileSelection from './pages/ProfileSelection'

// User Dashboards
import StudentDashboard from './pages/StudentDashboard'
import FarmerDashboard from './pages/FarmerDashboard'
import HouseholdDashboard from './pages/HouseholdDashboard'
import BusinessDashboard from './pages/BusinessDashboard'
import OrganizationDashboard from './pages/OrganizationDashboard'
import HospitalDashboard from './pages/HospitalDashboard'
import OtherDashboard from './pages/OtherDashboard'

// Government and Admin Pages
import GovernmentVerification from './pages/GovernmentVerification'
import GovernmentDashboard from './pages/GovernmentDashboard'
import AdminDashboard from './pages/AdminDashboard'

function App() {
  return (
    <Routes>

      {/* ================= MAIN PAGES ================= */}

      <Route path="/" element={<Home />} />

      <Route path="/login" element={<Login />} />

      <Route path="/register" element={<Register />} />

      <Route path="/profiles" element={<ProfileSelection />} />


      {/* ================= USER DASHBOARDS ================= */}

      <Route
        path="/student-dashboard"
        element={<StudentDashboard />}
      />

      <Route
        path="/farmer-dashboard"
        element={<FarmerDashboard />}
      />

      <Route
        path="/household-dashboard"
        element={<HouseholdDashboard />}
      />

      <Route
        path="/business-dashboard"
        element={<BusinessDashboard />}
      />

      <Route
        path="/organization-dashboard"
        element={<OrganizationDashboard />}
      />

      <Route
        path="/hospital-dashboard"
        element={<HospitalDashboard />}
      />

      <Route
        path="/other-dashboard"
        element={<OtherDashboard />}
      />


      {/* ================= GOVERNMENT PAGES ================= */}

      <Route
        path="/government-verification"
        element={<GovernmentVerification />}
      />

      <Route
        path="/government-dashboard"
        element={<GovernmentDashboard />}
      />


      {/* ================= ADMIN DASHBOARD ================= */}

      <Route
        path="/admin-dashboard"
        element={<AdminDashboard />}
      />


      {/* ================= PAGE NOT FOUND ================= */}

      <Route
        path="*"
        element={
          <main
            style={{
              minHeight: '100vh',
              display: 'grid',
              placeContent: 'center',
              gap: 12,
              padding: 24,
              color: '#fff',
              background: '#061329',
              fontFamily: 'Arial, sans-serif',
              textAlign: 'center'
            }}
          >
            <h1>Page Not Found</h1>

            <p>
              The WattWise AI page you requested does not exist.
            </p>

            <Link
              to="/"
              style={{ color: '#55d6a0' }}
            >
              Return to WattWise AI
            </Link>
          </main>
        }
      />

    </Routes>
  )
}

export default App
