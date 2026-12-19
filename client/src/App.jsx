import { useEffect, useMemo, useState } from 'react';
import { BriefcaseBusiness, Check, ChevronDown, CircleHelp, LayoutGrid, Plus, Search, Sparkles } from 'lucide-react';
import { applicationsApi } from './api.js';
import ApplicationCard from './components/ApplicationCard.jsx';
import ApplicationForm from './components/ApplicationForm.jsx';

const FILTERS = ['All applications', 'Saved', 'Applied', 'Interview', 'Offer', 'Rejected'];

export default function App() {
  const [applications, setApplications] = useState([]);
  const [activeFilter, setActiveFilter] = useState('All applications');
  const [search, setSearch] = useState('');
  const [modalApplication, setModalApplication] = useState(undefined);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    applicationsApi.list()
      .then(setApplications)
      .catch((requestError) => setError(requestError.message))
      .finally(() => setLoading(false));
  }, []);

  const counts = useMemo(() => ({
    total: applications.length,
    interviews: applications.filter((item) => item.status === 'Interview').length,
    offers: applications.filter((item) => item.status === 'Offer').length,
  }), [applications]);

  const filteredApplications = useMemo(() => {
    const query = search.trim().toLowerCase();
    return applications.filter((item) => {
      const matchesStatus = activeFilter === 'All applications' || item.status === activeFilter;
      const matchesSearch = !query || [item.company, item.role, item.location]
        .some((value) => value?.toLowerCase().includes(query));
      return matchesStatus && matchesSearch;
    });
  }, [applications, activeFilter, search]);

  async function saveApplication(values) {
    setSaving(true);
    setError('');
    try {
      const saved = modalApplication
        ? await applicationsApi.update(modalApplication._id, values)
        : await applicationsApi.create(values);
      setApplications((current) => modalApplication
        ? current.map((item) => item._id === saved._id ? saved : item)
        : [saved, ...current]);
      setModalApplication(undefined);
    } finally {
      setSaving(false);
    }
  }

  async function deleteApplication(application) {
    const confirmed = window.confirm(`Remove the ${application.role} application at ${application.company}?`);
    if (!confirmed) return;

    setError('');
    try {
      await applicationsApi.remove(application._id);
      setApplications((current) => current.filter((item) => item._id !== application._id));
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="/" aria-label="Trailhead home">
          <span className="brand-mark"><Sparkles size={18} /></span>
          <span>trailhead<span className="brand-period">.</span></span>
        </a>
        <div className="workspace-label">WORKSPACE</div>
        <div className="workspace-switcher">
          <span className="workspace-avatar">K</span>
          <span className="workspace-name">My search</span>
          <ChevronDown size={15} />
        </div>
        <div className="sidebar-section-label">OVERVIEW</div>
        <button className="nav-item nav-active"><LayoutGrid size={17} /> Applications <span className="nav-count">{counts.total}</span></button>
        <div className="sidebar-footer">
          <div className="tip-card">
            <span className="tip-icon"><CircleHelp size={16} /></span>
            <p><strong>One step at a time.</strong><br />Every application is progress.</p>
          </div>
          <div className="profile-row">
            <div className="profile-avatar">ME</div>
            <div><strong>Your workspace</strong><span>Personal space</span></div>
            <span className="profile-menu">···</span>
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="breadcrumb">My search <span>/</span> <strong>Applications</strong></div>
          <div className="topbar-right">
            <span className="sync-indicator"><span className="sync-dot" /> All changes saved</span>
            <span className="topbar-avatar">KN</span>
          </div>
        </header>

        <div className="page-content">
          <section className="welcome-row">
            <div>
              <p className="eyebrow">YOUR NEXT CHAPTER STARTS HERE</p>
              <h1>Keep the momentum.</h1>
              <p className="page-subtitle">A little progress adds up. Here's where you are today.</p>
            </div>
            <button className="button button-primary add-button" onClick={() => setModalApplication(null)}>
              <Plus size={18} /> Add application
            </button>
          </section>

          <section className="stats-grid" aria-label="Application statistics">
            <div className="stat-card stat-total">
              <div className="stat-header"><span>Total applications</span><BriefcaseBusiness size={17} /></div>
              <div className="stat-number">{counts.total}<span className="stat-unit"> roles</span></div>
              <div className="stat-foot"><span className="stat-foot-icon"><Check size={12} /></span> Your journey, in one place</div>
            </div>
            <div className="stat-card">
              <div className="stat-header"><span>In conversation</span><span className="stat-mark mark-amber">↗</span></div>
              <div className="stat-number">{counts.interviews}<span className="stat-unit"> interviews</span></div>
              <div className="stat-foot">Keep showing up. It's working.</div>
            </div>
            <div className="stat-card">
              <div className="stat-header"><span>Good news</span><span className="stat-mark mark-green">✳</span></div>
              <div className="stat-number">{counts.offers}<span className="stat-unit"> offers</span></div>
              <div className="stat-foot">Every yes starts with a first step.</div>
            </div>
          </section>

          <section className="applications-section">
            <div className="section-heading">
              <div>
                <h2>Your applications</h2>
                <p>Keep track of every opportunity you're pursuing.</p>
              </div>
              <div className="section-controls">
                <label className="search-box">
                  <Search size={16} />
                  <input aria-label="Search applications" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search roles..." />
                  <kbd>⌘ K</kbd>
                </label>
                <button className="button button-quiet filter-button" onClick={() => setActiveFilter('All applications')}>
                  All statuses <ChevronDown size={15} />
                </button>
              </div>
            </div>

            <div className="filter-tabs" role="tablist" aria-label="Filter applications by status">
              {FILTERS.map((filter) => (
                <button
                  key={filter}
                  role="tab"
                  aria-selected={activeFilter === filter}
                  className={`filter-tab ${activeFilter === filter ? 'tab-active' : ''}`}
                  onClick={() => setActiveFilter(filter)}
                >
                  {filter}
                  {filter === 'All applications' && <span className="tab-count">{counts.total}</span>}
                </button>
              ))}
            </div>

            {error && <div className="notice-error" role="alert">{error}</div>}
            {loading ? (
              <div className="empty-state"><div className="loading-spinner" /><p>Finding your applications…</p></div>
            ) : filteredApplications.length ? (
              <div className="application-grid">
                {filteredApplications.map((application) => (
                  <ApplicationCard
                    key={application._id}
                    application={application}
                    onEdit={setModalApplication}
                    onDelete={deleteApplication}
                  />
                ))}
              </div>
            ) : (
              <div className="empty-state">
                <div className="empty-icon"><BriefcaseBusiness size={21} /></div>
                <h3>{applications.length ? 'No matches just yet' : 'Your next opportunity starts here'}</h3>
                <p>{applications.length ? 'Try another search or status filter.' : 'Add your first role to keep all your applications in one calm, clear place.'}</p>
                {!applications.length && <button className="button button-primary" onClick={() => setModalApplication(null)}><Plus size={17} /> Add first application</button>}
              </div>
            )}
          </section>

          <footer className="page-footer">
            <span>Made for the work it takes to get there.</span>
            <span>Trailhead <span className="footer-dot">·</span> 2026</span>
          </footer>
        </div>
      </main>

      {modalApplication !== undefined && (
        <ApplicationForm
          application={modalApplication}
          onClose={() => setModalApplication(undefined)}
          onSubmit={saveApplication}
          saving={saving}
        />
      )}
    </div>
  );
}
