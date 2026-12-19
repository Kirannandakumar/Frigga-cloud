import { useEffect, useState } from 'react';
import { X } from 'lucide-react';

const EMPTY_FORM = {
  company: '',
  role: '',
  status: 'Applied',
  appliedDate: new Date().toISOString().slice(0, 10),
  location: '',
  link: '',
  notes: '',
};

export default function ApplicationForm({ application, onClose, onSubmit, saving }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState('');

  useEffect(() => {
    setForm(application ? {
      company: application.company ?? '',
      role: application.role ?? '',
      status: application.status ?? 'Applied',
      appliedDate: application.appliedDate?.slice(0, 10) ?? EMPTY_FORM.appliedDate,
      location: application.location ?? '',
      link: application.link ?? '',
      notes: application.notes ?? '',
    } : EMPTY_FORM);
  }, [application]);

  function updateField(event) {
    setError('');
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function submit(event) {
    event.preventDefault();
    try {
      await onSubmit(form);
    } catch (submitError) {
      setError(submitError.message);
    }
  }

  return (
    <div className="modal-backdrop" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose();
    }}>
      <section className="modal-card" role="dialog" aria-modal="true" aria-labelledby="form-title">
        <div className="modal-heading">
          <div>
            <p className="eyebrow">{application ? 'KEEP IT UP TO DATE' : 'A NEW OPPORTUNITY'}</p>
            <h2 id="form-title">{application ? 'Edit application' : 'Add an application'}</h2>
          </div>
          <button className="icon-button" type="button" onClick={onClose} aria-label="Close form">
            <X size={19} />
          </button>
        </div>
        <form className="application-form" onSubmit={submit}>
          <div className="form-grid">
            <label>
              Company <span className="required">*</span>
              <input autoFocus required maxLength={80} name="company" value={form.company} onChange={updateField} placeholder="e.g. Northstar Labs" />
            </label>
            <label>
              Role <span className="required">*</span>
              <input required maxLength={100} name="role" value={form.role} onChange={updateField} placeholder="e.g. Frontend Intern" />
            </label>
            <label>
              Status
              <select name="status" value={form.status} onChange={updateField}>
                <option>Saved</option>
                <option>Applied</option>
                <option>Interview</option>
                <option>Offer</option>
                <option>Rejected</option>
              </select>
            </label>
            <label>
              Date applied
              <input type="date" name="appliedDate" value={form.appliedDate} onChange={updateField} />
            </label>
            <label>
              Location
              <input maxLength={100} name="location" value={form.location} onChange={updateField} placeholder="e.g. Remote · Bengaluru" />
            </label>
            <label>
              Job link
              <input type="url" maxLength={500} name="link" value={form.link} onChange={updateField} placeholder="https://…" />
            </label>
            <label className="form-wide">
              Notes
              <textarea maxLength={1000} rows="3" name="notes" value={form.notes} onChange={updateField} placeholder="A detail you want to remember…" />
            </label>
          </div>
          {error && <p className="form-error" role="alert">{error}</p>}
          <div className="form-actions">
            <button type="button" className="button button-quiet" onClick={onClose}>Cancel</button>
            <button type="submit" className="button button-primary" disabled={saving}>
              {saving ? 'Saving…' : application ? 'Save changes' : 'Add application'}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
