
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
      description: 'Manage electricity used for studying and personal devices.',
      route: '/student-dashboard'
    },
    {
      name: 'Farmer',
      icon: '🌾',
      description: 'Monitor irrigation pumps and agricultural equipment.',
      route: '/farmer-dashboard'
    },
    {
      name: 'Household',
      icon: '🏠',
      description: 'Manage home appliances and electricity bills.',
      route: '/household-dashboard'
    },
    {
      name: 'Business',
      icon: '🏪',
      description: 'Monitor shop equipment and business energy costs.',
      route: '/business-dashboard'
    },
    {
      name: 'Organization',
      icon: '🏢',
      description: 'Manage energy consumption across buildings.',
      route: '/organization-dashboard'
    },
    {
      name: 'Hospital',
      icon: '🏥',
      description: 'Monitor medical equipment and hospital departments.',
      route: '/hospital-dashboard'
    },
    {
      name: 'Government',
      icon: '🏛️',
      description: 'Access public infrastructure energy intelligence.',
      route: '/government-verification'
    },
    {
      name: 'Other',
      icon: '⚡',
      description: 'Manage energy consumption for any other user category.',
      route: '/other-dashboard'
    }
  ]

  const handleProfileClick = (profile) => {
    setSelectedProfile(profile.name)

    // Save selected profile
    localStorage.setItem('ww-selected-profile', profile.name)

    // Navigate to the selected dashboard or verification page
    navigate(profile.route)
  }

  return (
    <div className="profile-page">

      {/* Header */}
      <header className="profile-header">
        <h1>
          WattWise <span>AI</span>
        </h1>

        <p>Your Personal Energy Intelligence Platform</p>
      </header>

      {/* Profile Selection */}
      <section className="profile-content">

        <h2>Choose Your Profile</h2>

        <p className="profile-subtitle">
          Select the category that best describes how you use energy.
        </p>

        <div className="profile-grid">

          {profiles.map((profile) => (
            <button
              key={profile.name}
              type="button"
              className={`profile-card ${
                selectedProfile === profile.name ? 'selected' : ''
              }`}
              onClick={() => handleProfileClick(profile)}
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
