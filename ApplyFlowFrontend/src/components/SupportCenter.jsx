import { useCallback, useEffect, useState } from 'react'
import { ticketsApi } from '../api/client.js'

function formatStatus(status) {
  return status.replace('_', ' ').toLowerCase().replace(/^\w/, (letter) => letter.toUpperCase())
}

export default function SupportCenter({ onUnauthorized }) {
  const [tickets, setTickets] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [form, setForm] = useState({ subject: '', message: '' })

  const loadTickets = useCallback(async () => {
    setError('')
    try {
      const { tickets: results } = await ticketsApi.list(onUnauthorized)
      setTickets(results)
    } catch (loadError) {
      if (loadError.status !== 401) setError(loadError.message)
    } finally {
      setLoading(false)
    }
  }, [onUnauthorized])

  useEffect(() => {
    let active = true
    ticketsApi.list(onUnauthorized)
      .then(({ tickets: results }) => {
        if (active) setTickets(results)
      })
      .catch((loadError) => {
        if (active && loadError.status !== 401) setError(loadError.message)
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => { active = false }
  }, [onUnauthorized])

  const submit = async (event) => {
    event.preventDefault()
    setSubmitting(true)
    setError('')
    setNotice('')
    try {
      await ticketsApi.create({
        subject: form.subject.trim(),
        message: form.message.trim(),
      }, onUnauthorized)
      setForm({ subject: '', message: '' })
      setNotice('Your support request has been sent.')
      await loadTickets()
    } catch (submitError) {
      if (submitError.status !== 401) setError(submitError.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="support-layout">
      <div className="panel support-compose">
        <div className="panel-heading">
          <div>
            <p className="eyebrow">WE’RE HERE TO HELP</p>
            <h2>Contact support</h2>
          </div>
        </div>
        <p className="support-intro">Send a question to the ApplyFlow team. You can follow the conversation below.</p>
        {error && <p className="form-error" role="alert">{error}</p>}
        {notice && <p className="form-success" role="status">{notice}</p>}
        <form className="support-form" onSubmit={submit}>
          <label>Subject
            <input value={form.subject} onChange={(event) => setForm({ ...form, subject: event.target.value })} maxLength="200" required />
          </label>
          <label>How can we help?
            <textarea value={form.message} onChange={(event) => setForm({ ...form, message: event.target.value })} rows="4" maxLength="5000" required />
          </label>
          <button className="button button-primary" type="submit" disabled={submitting}>
            {submitting ? 'Sending…' : 'Send request'}
          </button>
        </form>
      </div>

      <div className="support-ticket-list">
        <div className="section-heading">
          <div>
            <p className="eyebrow">YOUR CONVERSATIONS</p>
            <h2>Support requests</h2>
          </div>
          {!loading && <span className="count-pill">{tickets.length} total</span>}
        </div>
        {loading ? (
          <div className="panel loading-panel"><span className="spinner" /> Loading your requests…</div>
        ) : tickets.length === 0 ? (
          <div className="panel empty-state compact-empty">
            <h3>No support requests yet</h3>
            <p>When you contact us, your messages and our replies will appear here.</p>
          </div>
        ) : (
          <div className="ticket-list">
            {tickets.map((ticket) => (
              <article className="panel ticket-card" key={ticket._id}>
                <div className="ticket-title-row">
                  <h3>{ticket.subject}</h3>
                  <span className={`ticket-status ticket-${ticket.status.toLowerCase()}`}>{formatStatus(ticket.status)}</span>
                </div>
                <p className="ticket-message">{ticket.message}</p>
                {ticket.replies?.length > 0 && (
                  <div className="ticket-replies">
                    <p className="eyebrow">REPLIES</p>
                    {ticket.replies.map((reply, index) => (
                      <div className="ticket-reply" key={`${ticket._id}-${reply.createdAt || index}`}>
                        <strong>{reply.authorRole === 'ADMIN' ? 'ApplyFlow support' : 'You'}</strong>
                        <p>{reply.message}</p>
                      </div>
                    ))}
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
