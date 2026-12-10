const statusClass = {
  APPLIED: 'status-applied',
  SCREENING: 'status-screening',
  INTERVIEW: 'status-interview',
  OFFER: 'status-offer',
  REJECTED: 'status-rejected',
  WITHDRAWN: 'status-withdrawn',
}

function formatLabel(value) {
  return value ? value.replaceAll('_', ' ').toLowerCase().replace(/^\w/, (letter) => letter.toUpperCase()) : ''
}

export default function ApplicationCard({ application, onEdit, onDelete, deleting }) {
  const appliedDate = new Intl.DateTimeFormat(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date(application.appliedDate))

  return (
    <article className="application-card">
      <div className="application-main">
        <div className="company-avatar" aria-hidden="true">
          {(application.company || '?').slice(0, 1).toUpperCase()}
        </div>
        <div className="application-copy">
          <h3>{application.position}</h3>
          <p className="company-name">{application.company}</p>
          <div className="application-meta">
            {application.location && <span>{application.location}</span>}
            {application.jobType && <span>{formatLabel(application.jobType)}</span>}
            <span>Applied {appliedDate}</span>
          </div>
          {application.notes && <p className="application-notes">{application.notes}</p>}
        </div>
      </div>
      <div className="application-actions">
        <span className={`status-badge ${statusClass[application.status] || ''}`}>
          <span className="status-dot" />
          {formatLabel(application.status)}
        </span>
        <button type="button" className="icon-button" onClick={onEdit} aria-label={`Edit ${application.position} at ${application.company}`}>
          Edit
        </button>
        <button type="button" className="icon-button danger-text" onClick={onDelete} disabled={deleting} aria-label={`Delete ${application.position} at ${application.company}`}>
          {deleting ? 'Deleting…' : 'Delete'}
        </button>
      </div>
    </article>
  )
}
