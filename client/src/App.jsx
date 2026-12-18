
import { useState, useEffect } from 'react'
import axios from 'axios'
import Auth from './Auth'
import './App.css'

const API_URL = 'http://localhost:5000/api/applications'

function App() {
  const [token, setToken] = useState(
    () => localStorage.getItem('careerTrackToken') || ''
  )

  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('careerTrackUser')) || null
    } catch {
      return null
    }
  })

  const [applications, setApplications] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [activePage, setActivePage] = useState('Dashboard')

  const [company, setCompany] = useState('')
  const [role, setRole] = useState('')
  const [location, setLocation] = useState('')
  const [status, setStatus] = useState('Applied')

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [darkMode, setDarkMode] = useState(
    () => localStorage.getItem('careerTrackTheme') === 'dark'
  )

  const authConfig = {
    headers: {
      Authorization: `Bearer ${token}`
    }
  }

  // Save theme preference
  useEffect(() => {
    localStorage.setItem(
      'careerTrackTheme',
      darkMode ? 'dark' : 'light'
    )
  }, [darkMode])

  // Save login details
  function handleAuthSuccess(data) {
    localStorage.setItem('careerTrackToken', data.token)
    localStorage.setItem('careerTrackUser', JSON.stringify(data.user))

    setToken(data.token)
    setUser(data.user)
    setError('')
  }

  // Logout
  function handleLogout() {
    localStorage.removeItem('careerTrackToken')
    localStorage.removeItem('careerTrackUser')

    setToken('')
    setUser(null)
    setApplications([])
    setActivePage('Dashboard')
    setShowForm(false)
    setError('')
  }

  // Fetch logged-in user's applications
  useEffect(() => {
    if (!token) {
      setLoading(false)
      return
    }

    const fetchApplications = async () => {
      setLoading(true)
      setError('')

      try {
        const response = await axios.get(API_URL, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        })

        setApplications(response.data)
      } catch (err) {
        if (err.response?.status === 401) {
          handleLogout()
        } else {
          setError('Unable to fetch applications. Please check the backend.')
        }
      } finally {
        setLoading(false)
      }
    }

    fetchApplications()
  }, [token])

  // Add application
  async function addApplication(e) {
    e.preventDefault()
    setError('')

    try {
      const response = await axios.post(
        API_URL,
        { company, role, location, status },
        authConfig
      )

      setApplications(prev => [response.data, ...prev])

      setCompany('')
      setRole('')
      setLocation('')
      setStatus('Applied')
      setShowForm(false)
    } catch (err) {
      setError('Unable to add application.')
    }
  }

  // Delete application
  async function deleteApplication(id) {
    setError('')

    try {
      await axios.delete(`${API_URL}/${id}`, authConfig)

      setApplications(prev =>
        prev.filter(app => app._id !== id)
      )
    } catch (err) {
      setError('Unable to delete application.')
    }
  }

  // Update application status
  async function updateStatus(id, newStatus) {
    setError('')

    try {
      const response = await axios.put(
        `${API_URL}/${id}`,
        { status: newStatus },
        authConfig
      )

      setApplications(prev =>
        prev.map(app =>
          app._id === id ? response.data : app
        )
      )
    } catch (err) {
      setError('Unable to update application status.')
    }
  }

  const interviews = applications.filter(
    app => app.status === 'Interview'
  ).length

  const offers = applications.filter(
    app => app.status === 'Offer'
  ).length

  const rejected = applications.filter(
    app => app.status === 'Rejected'
  ).length

  const applied = applications.filter(
    app => app.status === 'Applied'
  ).length

  const menuItems = [
    'Dashboard',
    'My Applications',
    'Analytics',
    'Settings'
  ]

  const analyticsData = [
    { name: 'Applied', count: applied, color: '#2563eb' },
    { name: 'Interview', count: interviews, color: '#d97706' },
    { name: 'Offer', count: offers, color: '#16a34a' },
    { name: 'Rejected', count: rejected, color: '#dc2626' }
  ]

  // Show Login / Signup when logged out
  if (!token) {
    return <Auth onAuthSuccess={handleAuthSuccess} />
  }

  return (
    <div className={`app ${darkMode ? 'dark-mode' : 'light-mode'}`}>

      {/* Sidebar */}
      <aside className="sidebar">
        <h2>CareerTrack</h2>

        <nav>
          {menuItems.map(item => (
            <button
              key={item}
              className={activePage === item ? 'active-menu' : ''}
              onClick={() => {
                setActivePage(item)
                setShowForm(false)
                setError('')
              }}
            >
              {item}
            </button>
          ))}
        </nav>

        <div className="sidebar-user">
          <p>{user?.name || 'User'}</p>
          <button onClick={handleLogout}>
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="main">
        <h1>{activePage}</h1>

        <p>Manage your career journey in one place.</p>

        {error && (
          <p style={{ color: 'red' }}>{error}</p>
        )}

        {loading ? (
          <p>Loading applications...</p>
        ) : (
          <>

            {/* Dashboard */}
            {activePage === 'Dashboard' && (
              <>
                <div className="stats">

                  <div className="card">
                    <h3>Total Applications</h3>
                    <h2>{applications.length}</h2>
                  </div>

                  <div className="card">
                    <h3>Interviews</h3>
                    <h2>{interviews}</h2>
                  </div>

                  <div className="card">
                    <h3>Offers</h3>
                    <h2>{offers}</h2>
                  </div>

                </div>

                <section className="applications">
                  <h2>Recent Applications</h2>

                  {applications.length === 0 ? (
                    <p>No applications added yet.</p>
                  ) : (
                    <ul>
                      {applications.slice(0, 5).map(app => (
                        <li key={app._id} style={{ marginBottom: '15px' }}>
                          <strong>{app.company}</strong>
                          {' — '}
                          {app.role}
                          {' | '}
                          {app.status}
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              </>
            )}

            {/* My Applications */}
            {activePage === 'My Applications' && (
              <section className="applications">
                <h2>My Applications</h2>

                <button onClick={() => setShowForm(!showForm)}>
                  {showForm ? 'Close Form' : '+ Add Application'}
                </button>

                {showForm && (
                  <form onSubmit={addApplication}>

                    <input
                      type="text"
                      placeholder="Company Name"
                      value={company}
                      onChange={e => setCompany(e.target.value)}
                      required
                    />

                    <input
                      type="text"
                      placeholder="Job Role"
                      value={role}
                      onChange={e => setRole(e.target.value)}
                      required
                    />

                    <input
                      type="text"
                      placeholder="Location"
                      value={location}
                      onChange={e => setLocation(e.target.value)}
                      required
                    />

                    <select
                      value={status}
                      onChange={e => setStatus(e.target.value)}
                    >
                      <option>Applied</option>
                      <option>Interview</option>
                      <option>Offer</option>
                      <option>Rejected</option>
                    </select>

                    <button type="submit">
                      Save Application
                    </button>

                  </form>
                )}

                {applications.length === 0 ? (
                  <p>No applications added yet.</p>
                ) : (
                  <table>
                    <thead>
                      <tr>
                        <th>Company</th>
                        <th>Role</th>
                        <th>Location</th>
                        <th>Status</th>
                        <th>Action</th>
                      </tr>
                    </thead>

                    <tbody>
                      {applications.map(app => (
                        <tr key={app._id}>
                          <td>{app.company}</td>
                          <td>{app.role}</td>
                          <td>{app.location}</td>

                          <td>
                            <select
                              value={app.status}
                              onChange={e =>
                                updateStatus(app._id, e.target.value)
                              }
                            >
                              <option>Applied</option>
                              <option>Interview</option>
                              <option>Offer</option>
                              <option>Rejected</option>
                            </select>
                          </td>

                          <td>
                            <button onClick={() => deleteApplication(app._id)}>
                              Delete
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </section>
            )}

            {/* Analytics */}
            {activePage === 'Analytics' && (
              <section className="applications">
                <h2>Application Analytics</h2>

                <p>Track your job application progress.</p>

                <div className="stats">

                  <div className="card">
                    <h3>Total Applications</h3>
                    <h2>{applications.length}</h2>
                  </div>

                  <div className="card">
                    <h3>Applied</h3>
                    <h2>{applied}</h2>
                  </div>

                  <div className="card">
                    <h3>Interviews</h3>
                    <h2>{interviews}</h2>
                  </div>

                  <div className="card">
                    <h3>Offers</h3>
                    <h2>{offers}</h2>
                  </div>

                  <div className="card">
                    <h3>Rejected</h3>
                    <h2>{rejected}</h2>
                  </div>

                </div>

                <h3 style={{ margin: '30px 0 20px' }}>
                  Application Status Breakdown
                </h3>

                {analyticsData.map(item => (
                  <div key={item.name} style={{ marginBottom: '22px' }}>

                    <div style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      marginBottom: '8px'
                    }}>
                      <strong>{item.name}</strong>
                      <span>{item.count}</span>
                    </div>

                    <div style={{
                      height: '12px',
                      background: darkMode ? '#334155' : '#e2e8f0',
                      borderRadius: '10px',
                      overflow: 'hidden'
                    }}>
                      <div style={{
                        width: applications.length
                          ? `${(item.count / applications.length) * 100}%`
                          : '0%',
                        height: '100%',
                        background: item.color,
                        borderRadius: '10px'
                      }} />
                    </div>

                  </div>
                ))}
              </section>
            )}

            {/* Settings */}
            {activePage === 'Settings' && (
              <section className="applications">
                <h2>Settings</h2>

                <p>Manage your CareerTrack preferences.</p>

                <div className="card" style={{ marginBottom: '20px' }}>
                  <h3>Account Details</h3>
                  <p>Name: {user?.name}</p>
                  <p>Email: {user?.email}</p>
                </div>

                <div className="card" style={{ marginBottom: '20px' }}>
                  <h3>Application Preferences</h3>

                  <p>Application Name: CareerTrack</p>
                  <p>Default Status: Applied</p>

                  <div className="theme-setting">
                    <div>
                      <strong>Appearance</strong>
                      <p>{darkMode ? 'Dark Mode' : 'Light Mode'}</p>
                    </div>

                    <button
                      className="theme-toggle"
                      onClick={() => setDarkMode(prev => !prev)}
                    >
                      {darkMode
                        ? '☀️ Switch to Light Mode'
                        : '🌙 Switch to Dark Mode'}
                    </button>
                  </div>
                </div>

                <div className="card">
                  <h3>Data Management</h3>

                  <p>Your job application records are saved in your database.</p>

                  <p>You can view, update and delete records from My Applications.</p>
                </div>
              </section>
            )}

          </>
        )}
      </main>
    </div>
  )
}

export default App
