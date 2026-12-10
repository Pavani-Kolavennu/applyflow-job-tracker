import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { applicationsApi } from '../api/client.js'
import ApplicationCard from '../components/ApplicationCard.jsx'
import ApplicationForm from '../components/ApplicationForm.jsx'
import SupportCenter from '../components/SupportCenter.jsx'
import { useAuth } from '../context/useAuth.js'

export default function DashboardPage() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [applications, setApplications] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [notice, setNotice] = useState('')
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [saving, setSaving] = useState(false)
  const [deletingId, setDeletingId] = useState(null)
  const [activePanel, setActivePanel] = useState('applications')

  const handleUnauthorized = useCallback(() => {
    window.dispatchEvent(new Event('auth:unauthorized'))
    navigate('/login', { replace: true })
  }, [navigate])

  const loadApplications = useCallback(async () => {
    try {
      const { applications: results } = await applicationsApi.list(handleUnauthorized)
      setApplications(results)
    } catch (error) {
      if (error.status !== 401) setLoadError(error.message)
    } finally {
      setLoading(false)
    }
  }, [handleUnauthorized])

  useEffect(() => {
    let active = true

    applicationsApi.list(handleUnauthorized)
      .then(({ applications: results }) => {
        if (active) setApplications(results)
      })
      .catch((error) => {
        if (active && error.status !== 401) setLoadError(error.message)
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [handleUnauthorized])

  const startCreate = () => {
    setEditing(null)
    setFormOpen(true)
    setNotice('')
  }

  const startEdit = (application) => {
    setEditing(application)
    setFormOpen(true)
    setNotice('')
  }

  const saveApplication = async (payload) => {
    setSaving(true)
    try {
      if (editing) {
        await applicationsApi.update(editing._id, payload, handleUnauthorized)
        setNotice('Application updated.')
      } else {
        await applicationsApi.create(payload, handleUnauthorized)
        setNotice('Application added.')
      }
      setFormOpen(false)
      setEditing(null)
      await loadApplications()
    } finally {
      setSaving(false)
    }
  }

  const deleteApplication = async (application) => {
    const confirmed = window.confirm(`Delete your application to ${application.company}? This cannot be undone.`)
    if (!confirmed) return
    setDeletingId(application._id)
    setNotice('')
    try {
      await applicationsApi.remove(application._id, handleUnauthorized)
      setNotice('Application deleted.')
      await loadApplications()
    } catch (error) {
      if (error.status !== 401) setLoadError(error.message)
    } finally {
      setDeletingId(null)
    }
  }

  const signOut = async () => {
    try {
      await logout()
      navigate('/login', { replace: true })
    } catch (error) {
      setLoadError(error.message)
    }
  }

  return (
    <div className="dashboard-shell">
      <header className="topbar">
        <div className="topbar-inner">
          <a className="brand" href="/" aria-label="ApplyFlow dashboard">
            <span className="brand-mark">A</span>
            <span>applyflow</span>
          </a>
          <div className="topbar-user">
            <span className="user-avatar">{user?.name?.slice(0, 1).toUpperCase()}</span>
            <span className="user-name">{user?.name}</span>
            <button type="button" className="button button-quiet signout-button" onClick={signOut}>Log out</button>
          </div>
        </div>
      </header>

      <main className="dashboard-content">
        <section className="welcome-row">
          <div>
            <p className="eyebrow">YOUR JOB SEARCH, IN ONE PLACE</p>
            <h1>Good to see you, {user?.name?.split(' ')[0]}.</h1>
            <p className="welcome-copy">Keep every application moving forward, one step at a time.</p>
          </div>
          {!formOpen && (
            <button type="button" className="button button-primary add-button" onClick={startCreate}>
              <span aria-hidden="true">＋</span> Add application
            </button>
          )}
        </section>

        <nav className="portal-tabs" aria-label="User portal">
          <button type="button" className={activePanel === 'applications' ? 'portal-tab active' : 'portal-tab'} onClick={() => setActivePanel('applications')}>My applications</button>
          <button type="button" className={activePanel === 'support' ? 'portal-tab active' : 'portal-tab'} onClick={() => setActivePanel('support')}>Support</button>
        </nav>

        {notice && <p className="notice-success" role="status">{notice}</p>}
        {loadError && (
          <div className="notice-error" role="alert">
            <span>{loadError}</span>
            <button type="button" className="text-button" onClick={loadApplications}>Try again</button>
          </div>
        )}

        {activePanel === 'support' ? (
          <SupportCenter onUnauthorized={handleUnauthorized} />
        ) : (
          <>
        <section className="summary-card" aria-label="Application summary">
          <div className="summary-icon" aria-hidden="true">▤</div>
          <div>
            <p className="summary-label">Applications tracked</p>
            <p className="summary-value">{loading ? '—' : applications.length}</p>
          </div>
          <div className="summary-divider" />
          <p className="summary-hint">Your opportunities, thoughtfully organized.</p>
        </section>
        {formOpen && (
          <section className="panel form-panel">
            <div className="panel-heading">
              <div>
                <p className="eyebrow">{editing ? 'UPDATE DETAILS' : 'NEW OPPORTUNITY'}</p>
                <h2>{editing ? 'Edit application' : 'Add an application'}</h2>
              </div>
              <button type="button" className="close-button" onClick={() => setFormOpen(false)} aria-label="Close form">×</button>
            </div>
            <ApplicationForm
              key={editing?._id || 'new'}
              application={editing}
              onSave={saveApplication}
              onCancel={() => setFormOpen(false)}
              saving={saving}
            />
          </section>
        )}

        <section className="applications-section">
          <div className="section-heading">
            <div>
              <p className="eyebrow">YOUR PIPELINE</p>
              <h2>Applications</h2>
            </div>
            {!loading && <span className="count-pill">{applications.length} total</span>}
          </div>

          {loading ? (
            <div className="panel loading-panel"><span className="spinner" /> Loading your applications…</div>
          ) : applications.length === 0 ? (
            <div className="panel empty-state">
              <div className="empty-illustration" aria-hidden="true">✦</div>
              <h3>Your next opportunity starts here</h3>
              <p>Add your first application and keep all the important details close at hand.</p>
              {!formOpen && <button type="button" className="button button-primary" onClick={startCreate}>Add your first application</button>}
            </div>
          ) : (
            <div className="application-list">
              {applications.map((application) => (
                <ApplicationCard
                  key={application._id}
                  application={application}
                  onEdit={() => startEdit(application)}
                  onDelete={() => deleteApplication(application)}
                  deleting={deletingId === application._id}
                />
              ))}
            </div>
          )}
        </section>
          </>
        )}
        <footer className="dashboard-footer">Small steps add up. You’ve got this.</footer>
      </main>
    </div>
  )
}
