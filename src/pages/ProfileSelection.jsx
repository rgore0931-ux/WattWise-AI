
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
      description: 'Choose another category or a future user type.'
    }
  ]

  const handleProfileClick = (profileName) => {
    setSelectedProfile(profileName)

    if (profileName === 'Student') {
      navigate('/student-dashboard')
    } else if (profileName === 'Farmer') {
      navigate('/farmer-dashboard')
    } else if (profileName === 'Household') {
      navigate('/household-dashboard')
    }
  }

  return (
    <div className="profile-page">
      <header className="profile-header">
        <h1>WattWise <span>AI</span></h1>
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
              <span className="profile-icon">{profile.icon}</span>
              <h3>{profile.name}</h3>
              <p>{profile.description}</p>
            </button>
          ))}
        </div>

        {selectedProfile &&
          !['Student', 'Farmer', 'Household'].includes(selectedProfile) && (
            <div className="profile-selection-message">
              <h3>{selectedProfile} profile selected</h3>

              {selectedProfile === 'Government' ? (
                <p>
                  Government access requires official verification
                  and administrator approval.
                </p>
              ) : (
                <p>
                  Your {selectedProfile} dashboard will be prepared.
                </p>
              )}
            </div>
          )}
      </section>
    </div>
  )
}

export default ProfileSelection
