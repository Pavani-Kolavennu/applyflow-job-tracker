import { useState } from 'react'

const statuses = ['APPLIED', 'SCREENING', 'INTERVIEW', 'OFFER', 'REJECTED', 'WITHDRAWN']
const jobTypes = ['FULL_TIME', 'PART_TIME', 'INTERNSHIP', 'CONTRACT']

function toDateInput(value) {
  if (!value) return new Date().toISOString().slice(0, 10)
  return new Date(value).toISOString().slice(0, 10)
}

function getInitialForm(application) {
  return {
    company: application?.company || '',
    position: application?.position || '',
    status: application?.status || 'APPLIED',
    jobType: application?.jobType || '',
    location: application?.location || '',
    appliedDate: toDateInput(application?.appliedDate),
    notes: application?.notes || '',
  }
}

export default function ApplicationForm({ application, onSave, onCancel, saving }) {
  const [form, setForm] = useState(() => getInitialForm(application))
  const [error, setError] = useState('')

  const change = (event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }))
  }

  const submit = async (event) => {
    event.preventDefault()
    setError('')
    const payload = {
      company: form.company.trim(),
      position: form.position.trim(),
      status: form.status,
      appliedDate: form.appliedDate,
      ...(form.jobType ? { jobType: form.jobType } : {}),
      ...(form.location.trim() ? { location: form.location.trim() } : {}),
      ...(form.notes.trim() ? { notes: form.notes.trim() } : {}),
    }

    try {
      await onSave(payload)
    } catch (saveError) {
      setError(saveError.message)
    }
  }

  return (
    <form className="application-form" onSubmit={submit}>
      <div className="form-grid">
        <label>
          Company <span className="required">*</span>
          <input name="company" value={form.company} onChange={change} maxLength="200" required autoFocus />
        </label>
        <label>
          Position <span className="required">*</span>
          <input name="position" value={form.position} onChange={change} maxLength="200" required />
        </label>
        <label>
          Status
          <select name="status" value={form.status} onChange={change}>
            {statuses.map((status) => <option key={status} value={status}>{status.replace('_', ' ')}</option>)}
          </select>
        </label>
        <label>
          Job type
          <select name="jobType" value={form.jobType} onChange={change}>
            <option value="">Not specified</option>
            {jobTypes.map((type) => <option key={type} value={type}>{type.replace('_', ' ')}</option>)}
          </select>
        </label>
        <label>
          Location
          <input name="location" value={form.location} onChange={change} maxLength="200" placeholder="e.g. Remote" />
        </label>
        <label>
          Applied date
          <input name="appliedDate" type="date" value={form.appliedDate} onChange={change} required />
        </label>
        <label className="form-wide">
          Notes
          <textarea name="notes" value={form.notes} onChange={change} rows="4" maxLength="5000" placeholder="Add a reminder or a few details…" />
        </label>
      </div>
      {error && <p className="form-error" role="alert">{error}</p>}
      <div className="form-actions">
        <button type="button" className="button button-quiet" onClick={onCancel} disabled={saving}>Cancel</button>
        <button type="submit" className="button button-primary" disabled={saving}>
          {saving ? 'Saving…' : application ? 'Save changes' : 'Add application'}
        </button>
      </div>
    </form>
  )
}
