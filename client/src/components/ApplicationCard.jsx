import { ArrowUpRight, CalendarDays, MapPin, Pencil, Trash2 } from 'lucide-react';

const STATUS_CLASS = {
  Saved: 'status-saved',
  Applied: 'status-applied',
  Interview: 'status-interview',
  Offer: 'status-offer',
  Rejected: 'status-rejected',
};

function initials(company) {
  return company
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join('');
}

function formatDate(value) {
  return new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric', year: 'numeric' })
    .format(new Date(`${value.slice(0, 10)}T00:00:00`));
}

export default function ApplicationCard({ application, onEdit, onDelete }) {
  return (
    <article className="application-card">
      <div className="card-topline">
        <div className="company-mark" aria-hidden="true">{initials(application.company)}</div>
        <div className="card-actions">
          <button className="icon-button" onClick={() => onEdit(application)} aria-label={`Edit ${application.company} application`}>
            <Pencil size={16} />
          </button>
          <button className="icon-button delete-action" onClick={() => onDelete(application)} aria-label={`Delete ${application.company} application`}>
            <Trash2 size={16} />
          </button>
        </div>
      </div>
      <div className="card-title-row">
        <div>
          <h3>{application.role}</h3>
          <p className="company-name">{application.company}</p>
        </div>
        <span className={`status-pill ${STATUS_CLASS[application.status]}`}>{application.status}</span>
      </div>
      <div className="card-metadata">
        <span><CalendarDays size={14} /> {formatDate(application.appliedDate)}</span>
        {application.location && <span><MapPin size={14} /> {application.location}</span>}
      </div>
      {application.notes && <p className="card-notes">{application.notes}</p>}
      {application.link && (
        <a className="job-link" href={application.link} target="_blank" rel="noreferrer">
          View job posting <ArrowUpRight size={14} />
        </a>
      )}
    </article>
  );
}
