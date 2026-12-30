
import { Routes, Route } from 'react-router-dom'

import Home from './pages/Home'
import Login from './pages/Login'
import Register from './pages/Register'
import ProfileSelection from './pages/ProfileSelection'
import StudentDashboard from './pages/StudentDashboard'
import FarmerDashboard from './pages/FarmerDashboard'
import HouseholdDashboard from './pages/HouseholdDashboard'

function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/profiles" element={<ProfileSelection />} />

      {/* Student Dashboard */}
      <Route
        path="/student-dashboard"
        element={<StudentDashboard />}
      />

      {/* Farmer Dashboard */}
      <Route
        path="/farmer-dashboard"
        element={<FarmerDashboard />}
      />

      {/* Household Dashboard */}
      <Route
        path="/household-dashboard"
        element={<HouseholdDashboard />}
      />
    </Routes>
  )
}

export default App
