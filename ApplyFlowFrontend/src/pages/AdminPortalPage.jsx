import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { adminApi } from '../api/client.js'
import { useAuth } from '../context/useAuth.js'

const statuses = ['OPEN', 'IN_PROGRESS', 'RESOLVED']

function formatStatus(status) {
  return status.replace('_', ' ').toLowerCase().replace(/^\w/, (letter) => letter.toUpperCase())
}

function StatCard({ label, value, detail }) {
  return (
    <article className="admin-stat-card">
      <p className="summary-label">{label}</p>
      <p className="admin-stat-value">{value ?? '—'}</p>
      <p className="admin-stat-detail">{detail}</p>
    </article>
  )
}

export default function AdminPortalPage() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [stats, setStats] = useState(null)
  const [tickets, setTickets] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [drafts, setDrafts] = useState({})
  const [savingId, setSavingId] = useState(null)

  const handleUnauthorized = useCallback(() => {
    window.dispatchEvent(new Event('auth:unauthorized'))
    navigate('/login', { replace: true })
  }, [navigate])

  const loadPortal = useCallback(async () => {
    setError('')
    try {
      const [statsResult, ticketResult] = await Promise.all([
        adminApi.stats(handleUnauthorized),
        adminApi.tickets(handleUnauthorized),
      ])
      setStats(statsResult)
      setTickets(ticketResult.tickets)
    } catch (loadError) {
      if (loadError.status !== 401) setError(loadError.message)
    } finally {
      setLoading(false)
    }
  }, [handleUnauthorized])

  useEffect(() => {
    let active = true
    Promise.all([adminApi.stats(handleUnauthorized), adminApi.tickets(handleUnauthorized)])
      .then(([statsResult, ticketResult]) => {
        if (!active) return
        setStats(statsResult)
        setTickets(ticketResult.tickets)
      })
      .catch((loadError) => {
        if (active && loadError.status !== 401) setError(loadError.message)
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => { active = false }
  }, [handleUnauthorized])

  const updateTicket = async (ticket) => {
    const draft = drafts[ticket._id] || {}
    if (!draft.status && !draft.reply?.trim()) return
    setSavingId(ticket._id)
    setError('')
    setNotice('')
    try {
      await adminApi.updateTicket(ticket._id, {
        ...(draft.status && draft.status !== ticket.status ? { status: draft.status } : {}),
        ...(draft.reply?.trim() ? { reply: draft.reply.trim() } : {}),
      }, handleUnauthorized)
      setDrafts((current) => ({ ...current, [ticket._id]: { reply: '' } }))
      setNotice(`Updated “${ticket.subject}”.`)
      await loadPortal()
    } catch (updateError) {
      if (updateError.status !== 401) setError(updateError.message)
    } finally {
      setSavingId(null)
    }
  }

  const signOut = async () => {
    try {
      await logout()
      navigate('/login', { replace: true })
    } catch (logoutError) {
      setError(logoutError.message)
    }
  }

  const statusCounts = stats?.applicationStatuses || {}

  return (
    <div className="dashboard-shell admin-shell">
      <header className="topbar">
        <div className="topbar-inner">
          <a className="brand" href="/admin" aria-label="ApplyFlow admin portal">
            <span className="brand-mark">A</span>
            <span>applyflow <span className="brand-admin">ADMIN</span></span>
          </a>
          <div className="topbar-user">
            <span className="user-avatar admin-avatar">A</span>
            <span className="user-name">{user?.name}</span>
            <button type="button" className="button button-quiet signout-button" onClick={signOut}>Log out</button>
          </div>
        </div>
      </header>

      <main className="dashboard-content admin-content">
        <section className="welcome-row">
          <div>
            <p className="eyebrow">PLATFORM OPERATIONS</p>
            <h1>Welcome, {user?.name?.split(' ')[0]}.</h1>
            <p className="welcome-copy">A high-level view of ApplyFlow and its support queue.</p>
          </div>
        </section>

        {error && <div className="notice-error" role="alert"><span>{error}</span><button className="text-button" type="button" onClick={loadPortal}>Try again</button></div>}
        {notice && <p className="notice-success" role="status">{notice}</p>}

        <section className="admin-stats" aria-label="Aggregate platform statistics">
          <StatCard label="Registered users" value={loading ? null : stats?.totalUsers} detail="All user accounts" />
          <StatCard label="Applications tracked" value={loading ? null : stats?.totalApplications} detail="Aggregate count only" />
        </section>

        <section className="panel status-summary">
          <div className="section-heading">
            <div><p className="eyebrow">APPLICATION PIPELINE</p><h2>Aggregate status totals</h2></div>
          </div>
          <div className="status-count-grid">
            {['APPLIED', 'SCREENING', 'INTERVIEW', 'OFFER', 'REJECTED', 'WITHDRAWN'].map((status) => (
              <div className="status-count" key={status}>
                <span>{formatStatus(status)}</span>
                <strong>{loading ? '—' : statusCounts[status] || 0}</strong>
              </div>
            ))}
          </div>
        </section>

        <section className="admin-ticket-section">
          <div className="section-heading">
            <div><p className="eyebrow">CUSTOMER CARE</p><h2>Support tickets</h2></div>
            {!loading && <span className="count-pill">{tickets.length} total</span>}
          </div>
          {loading ? (
            <div className="panel loading-panel"><span className="spinner" /> Loading support queue…</div>
          ) : tickets.length === 0 ? (
            <div className="panel empty-state compact-empty"><h3>All clear</h3><p>There are no support tickets to review.</p></div>
          ) : (
            <div className="ticket-list">
              {tickets.map((ticket) => {
                const draft = drafts[ticket._id] || {}
                return (
                  <article className="panel admin-ticket-card" key={ticket._id}>
                    <div className="ticket-title-row">
                      <div>
                        <h3>{ticket.subject}</h3>
                        <p className="ticket-owner">{ticket.user?.name} · {ticket.user?.email}</p>
                      </div>
                      <span className={`ticket-status ticket-${ticket.status.toLowerCase()}`}>{formatStatus(ticket.status)}</span>
                    </div>
                    <p className="ticket-message">{ticket.message}</p>
                    {ticket.replies?.length > 0 && (
                      <div className="ticket-replies">
                        {ticket.replies.map((reply, index) => (
                          <div className="ticket-reply" key={`${ticket._id}-${reply.createdAt || index}`}>
                            <strong>{reply.authorRole === 'ADMIN' ? 'Support team' : 'User'}</strong>
                            <p>{reply.message}</p>
                          </div>
                        ))}
                      </div>
                    )}
                    <div className="admin-ticket-controls">
                      <label>Status
                        <select
                          value={draft.status ?? ticket.status}
                          onChange={(event) => setDrafts((current) => ({
                            ...current,
                            [ticket._id]: { ...current[ticket._id], status: event.target.value },
                          }))}
                        >
                          {statuses.map((status) => <option value={status} key={status}>{formatStatus(status)}</option>)}
                        </select>
                      </label>
                      <label className="reply-field">Reply to user
                        <textarea
                          value={draft.reply || ''}
                          onChange={(event) => setDrafts((current) => ({
                            ...current,
                            [ticket._id]: { ...current[ticket._id], reply: event.target.value },
                          }))}
                          rows="2"
                          maxLength="5000"
                          placeholder="Write a helpful response…"
                        />
                      </label>
                      <button
                        className="button button-primary"
                        type="button"
                        disabled={savingId === ticket._id || (draft.status === ticket.status && !draft.reply?.trim())}
                        onClick={() => updateTicket(ticket)}
                      >
                        {savingId === ticket._id ? 'Saving…' : 'Save update'}
                      </button>
                    </div>
                  </article>
                )
              })}
            </div>
          )}
        </section>
        <footer className="dashboard-footer">ApplyFlow platform administration</footer>
      </main>
    </div>
  )
}
