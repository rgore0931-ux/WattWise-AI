
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import './ProfileSelection.css'

function ProfileSelection() {
  const [selectedProfile, setSelectedProfile] = useState('')
  const navigate = useNavigate()

  const profiles = [
    {
      name: 'Student',
      icon: '🎓',
      description: 'Manage electricity used for studying and personal devices.'
    },
    {
      name: 'Farmer',
      icon: '🌾',
      description: 'Monitor irrigation pumps and agricultural equipment.'
    },
    {
      name: 'Household',
      icon: '🏠',
      description: 'Manage home appliances and electricity bills.'
    },
    {
      name: 'Business',
      icon: '🏪',
      description: 'Monitor shop equipment and business energy costs.'
    },
    {
      name: 'Organization',
      icon: '🏢',
      description: 'Manage energy consumption across buildings.'
    },
    {
      name: 'Hospital',
      icon: '🏥',
      description: 'Monitor medical equipment and hospital departments.'
    },
    {
      name: 'Government',
      icon: '🏛️',
      description: 'Access public infrastructure energy intelligence.'
    },
    {
      name: 'Other',
      icon: '⚡',
      description: 'Manage energy consumption for any other user category.'
    }
  ]

  const dashboardRoutes = {
    Student: '/student-dashboard',
    Farmer: '/farmer-dashboard',
    Household: '/household-dashboard',
    Business: '/business-dashboard',
    Organization: '/organization-dashboard',
    Hospital: '/hospital-dashboard',
    Government: '/government-verification',
    Other: '/other-dashboard'
  }

  const handleProfileClick = (profileName) => {
    setSelectedProfile(profileName)

    const route = dashboardRoutes[profileName]

    if (route) {
      navigate(route)
    }
  }

  return (
    <div className="profile-page">

      <header className="profile-header">
        <h1>
          WattWise <span>AI</span>
        </h1>

        <p>Your Personal Energy Intelligence Platform</p>
      </header>

      <section className="profile-content">

        <h2>Choose Your Profile</h2>

        <p className="profile-subtitle">
          Select the category that best describes how you use energy.
        </p>

        <div className="profile-grid">

          {profiles.map((profile) => (
            <button
              key={profile.name}
              className={`profile-card ${
                selectedProfile === profile.name ? 'selected' : ''
              }`}
              onClick={() => handleProfileClick(profile.name)}
            >
              <span className="profile-icon">
                {profile.icon}
              </span>

              <h3>{profile.name}</h3>

              <p>{profile.description}</p>
            </button>
          ))}

        </div>

      </section>
    </div>
  )
}

export default ProfileSelection
