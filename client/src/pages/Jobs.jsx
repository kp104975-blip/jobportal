import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Search, MapPin, Briefcase, DollarSign, Crown, Lock, ChevronRight, Check, Send, AlertTriangle, X } from 'lucide-react';

export default function Jobs({ onOpenPremium }) {
  const { token, user, isAuthenticated, getAuthHeaders, API_BASE_URL } = useAuth();
  
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Filtering states
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [premiumFilter, setPremiumFilter] = useState('');
  
  // Selection/Detail states
  const [selectedJob, setSelectedJob] = useState(null);
  
  // Application modal state
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [resumeUrl, setResumeUrl] = useState('');
  const [coverLetter, setCoverLetter] = useState('');
  const [applying, setApplying] = useState(false);
  const [applyError, setApplyError] = useState('');
  const [appliedJobIds, setAppliedJobIds] = useState(new Set());

  // Fetch jobs list
  const fetchJobs = async () => {
    setLoading(true);
    try {
      const headers = {};
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }
      const response = await fetch(`${API_BASE_URL}/jobs`, { headers });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Failed to fetch jobs.');
      }
      setJobs(data);
      if (data.length > 0 && !selectedJob) {
        setSelectedJob(data[0]);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Fetch candidate's applications to see what they already applied to
  const fetchAppliedJobs = async () => {
    if (!isAuthenticated || user.role === 'admin') return;
    try {
      const response = await fetch(`${API_BASE_URL}/applications`, {
        headers: getAuthHeaders()
      });
      const data = await response.json();
      if (response.ok) {
        const ids = new Set(data.map(app => app.jobId));
        setAppliedJobIds(ids);
      }
    } catch (e) {
      console.error('Error fetching applied jobs list:', e);
    }
  };

  useEffect(() => {
    fetchJobs();
    fetchAppliedJobs();
  }, [token]);

  // Synchronise selected job fields if jobs update
  useEffect(() => {
    if (selectedJob) {
      const updated = jobs.find(j => j.id === selectedJob.id);
      if (updated) setSelectedJob(updated);
    }
  }, [jobs]);

  // Apply search/filters
  const filteredJobs = jobs.filter((job) => {
    const matchesSearch = 
      job.title.toLowerCase().includes(search.toLowerCase()) ||
      job.company.toLowerCase().includes(search.toLowerCase()) ||
      job.location.toLowerCase().includes(search.toLowerCase());
      
    const matchesType = typeFilter === '' || job.type === typeFilter;
    
    const matchesPremium = 
      premiumFilter === '' || 
      (premiumFilter === 'premium' && job.isPremium === 1) ||
      (premiumFilter === 'regular' && job.isPremium === 0);

    return matchesSearch && matchesType && matchesPremium;
  });

  const handleApplySubmit = async (e) => {
    e.preventDefault();
    if (!resumeUrl || !coverLetter) return;

    setApplying(true);
    setApplyError('');

    try {
      const response = await fetch(`${API_BASE_URL}/applications/apply/${selectedJob.id}`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ resumeUrl, coverLetter })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Submission failed.');
      }

      alert('🎉 Application submitted successfully!');
      setAppliedJobIds(prev => new Set([...prev, selectedJob.id]));
      setShowApplyModal(false);
      setResumeUrl('');
      setCoverLetter('');
    } catch (err) {
      setApplyError(err.message);
    } finally {
      setApplying(false);
    }
  };

  const getRequirementsList = (reqString) => {
    try {
      return JSON.parse(reqString);
    } catch (e) {
      return [reqString || 'No detailed requirements.'];
    }
  };

  return (
    <div className="container" style={{ paddingBottom: '40px' }}>
      
      {/* Header Search Filter Panel */}
      <div className="glass-panel" style={{
        borderRadius: 'var(--radius-md)',
        padding: '24px',
        marginBottom: '30px',
        display: 'flex',
        flexWrap: 'wrap',
        gap: '16px',
        alignItems: 'center'
      }}>
        {/* Search */}
        <div style={{ flex: '2 1 300px', position: 'relative' }}>
          <Search size={18} color="var(--text-muted)" style={{ position: 'absolute', left: '14px', top: '14px' }} />
          <input
            type="text"
            className="form-control"
            style={{ paddingLeft: '44px' }}
            placeholder="Search by job title, company, or keyword..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {/* Filter Type */}
        <div style={{ flex: '1 1 150px' }}>
          <select 
            className="form-control" 
            value={typeFilter} 
            onChange={(e) => setTypeFilter(e.target.value)}
            style={{ background: '#131b31' }}
          >
            <option value="">All Job Types</option>
            <option value="Full-time">Full-time</option>
            <option value="Part-time">Part-time</option>
            <option value="Contract">Contract</option>
            <option value="Remote">Remote</option>
          </select>
        </div>

        {/* Filter Premium */}
        <div style={{ flex: '1 1 150px' }}>
          <select 
            className="form-control" 
            value={premiumFilter} 
            onChange={(e) => setPremiumFilter(e.target.value)}
            style={{ background: '#131b31' }}
          >
            <option value="">All Listings</option>
            <option value="regular">Regular Jobs</option>
            <option value="premium">Premium Jobs ⭐</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '60px 0' }}>
          <span className="spinner" style={{ width: '40px', height: '40px' }}></span>
        </div>
      ) : error ? (
        <div style={{ textAlign: 'center', color: 'var(--danger)', padding: '40px 0' }}>
          <h3>Error loading listings</h3>
          <p>{error}</p>
        </div>
      ) : filteredJobs.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '80px 0', background: 'var(--bg-surface)', borderRadius: 'var(--radius-md)' }}>
          <Briefcase size={48} color="var(--text-muted)" style={{ marginBottom: '16px' }} />
          <h3>No jobs match your search parameters.</h3>
          <p style={{ color: 'var(--text-muted)' }}>Try resetting your filter or searching for another keyword.</p>
        </div>
      ) : (
        /* Split view: Jobs List + Job Details */
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1.2fr 1.8fr',
          gap: '30px',
          alignItems: 'start'
        }} className="jobs-split-container">
          
          {/* Left Column: Jobs List */}
          <div style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '16px',
            maxHeight: '75vh',
            overflowY: 'auto',
            paddingRight: '6px'
          }} className="jobs-list-col">
            {filteredJobs.map((job) => {
              const isSelected = selectedJob && selectedJob.id === job.id;
              return (
                <div
                  key={job.id}
                  onClick={() => setSelectedJob(job)}
                  className="glass-panel"
                  style={{
                    padding: '20px',
                    borderRadius: 'var(--radius-md)',
                    cursor: 'pointer',
                    transition: 'var(--transition)',
                    border: isSelected 
                      ? '1px solid var(--primary)' 
                      : (job.isPremium ? '1px solid rgba(251, 191, 36, 0.25)' : '1px solid var(--border-color)'),
                    boxShadow: isSelected 
                      ? '0 0 15px var(--primary-glow)' 
                      : (job.isPremium ? '0 0 10px rgba(251, 191, 36, 0.05)' : 'none'),
                    background: isSelected ? 'rgba(99, 102, 241, 0.04)' : 'rgba(18, 24, 38, 0.7)'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                    <h3 style={{ fontSize: '1.15rem', color: isSelected ? 'var(--primary)' : 'white' }}>{job.title}</h3>
                    {job.isPremium === 1 ? (
                      <span className="badge badge-premium">
                        <Crown size={12} fill="var(--premium-gold)" />
                        Premium
                      </span>
                    ) : (
                      <span className="badge badge-regular">Regular</span>
                    )}
                  </div>
                  
                  <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '12px', fontWeight: 500 }}>
                    {job.company}
                  </div>

                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <MapPin size={14} />
                      {job.location}
                    </span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <Briefcase size={14} />
                      {job.type}
                    </span>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '16px', borderTop: '1px solid var(--border-color)', paddingTop: '12px' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px', color: job.isLocked ? 'var(--text-muted)' : 'var(--success)', fontWeight: 600, fontSize: '0.9rem' }}>
                      <DollarSign size={14} />
                      {job.salary}
                    </span>
                    <ChevronRight size={16} color="var(--text-muted)" />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Right Column: Active Job Details */}
          {selectedJob && (
            <div className="glass-panel" style={{
              borderRadius: 'var(--radius-md)',
              padding: '30px',
              position: 'sticky',
              top: '110px',
              maxHeight: '75vh',
              overflowY: 'auto'
            }} className="jobs-details-col">
              
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', borderBottom: '1px solid var(--border-color)', paddingBottom: '20px', marginBottom: '24px' }}>
                <div>
                  <h2 style={{ fontSize: '1.5rem', marginBottom: '6px' }}>{selectedJob.title}</h2>
                  <p style={{ color: 'var(--primary)', fontWeight: 600, fontSize: '1.05rem' }}>{selectedJob.company}</p>
                </div>
                {selectedJob.isPremium === 1 ? (
                  <span className="badge badge-premium" style={{ padding: '6px 12px', fontSize: '0.8rem' }}>
                    <Crown size={14} fill="var(--premium-gold)" />
                    Premium Position
                  </span>
                ) : (
                  <span className="badge badge-regular" style={{ padding: '6px 12px', fontSize: '0.8rem' }}>Regular Job</span>
                )}
              </div>

              {/* Core Attributes */}
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))',
                gap: '16px',
                marginBottom: '24px',
                background: 'rgba(255, 255, 255, 0.02)',
                padding: '16px',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--border-color)'
              }}>
                <div>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Location</span>
                  <div style={{ fontWeight: 600, fontSize: '0.9rem', color: 'white', display: 'flex', alignItems: 'center', gap: '4px', marginTop: '2px' }}>
                    <MapPin size={14} />
                    {selectedJob.location}
                  </div>
                </div>
                <div>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Job Type</span>
                  <div style={{ fontWeight: 600, fontSize: '0.9rem', color: 'white', display: 'flex', alignItems: 'center', gap: '4px', marginTop: '2px' }}>
                    <Briefcase size={14} />
                    {selectedJob.type}
                  </div>
                </div>
                <div>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Compensation Range</span>
                  <div style={{ fontWeight: 600, fontSize: '0.9rem', color: selectedJob.isLocked ? 'var(--text-muted)' : 'var(--success)', display: 'flex', alignItems: 'center', gap: '4px', marginTop: '2px' }}>
                    <DollarSign size={14} />
                    {selectedJob.salary}
                  </div>
                </div>
              </div>

              {/* Gated Details Block */}
              {selectedJob.isLocked ? (
                <div style={{ position: 'relative', overflow: 'hidden' }}>
                  {/* Blurred Backdrop */}
                  <div style={{ filter: 'blur(5px)', userSelect: 'none', opacity: 0.25, pointerEvents: 'none' }}>
                    <h4 style={{ marginBottom: '10px' }}>Job Description</h4>
                    <p style={{ marginBottom: '20px' }}>
                      Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed eget lacus sit amet magna convallis dictum. 
                      Nam interdum, elit eu facilisis volutpat, eros leo mollis lorem, ac finibus ipsum magna in nunc.
                    </p>
                    <h4 style={{ marginBottom: '10px' }}>Required Technical Experience</h4>
                    <ul>
                      <li>Strong experience with engineering pipelines.</li>
                      <li>Understanding of scale and backend databases.</li>
                    </ul>
                  </div>

                  {/* Lock Screen overlay */}
                  <div style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: '100%',
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    textAlign: 'center',
                    background: 'linear-gradient(180deg, rgba(18, 24, 38, 0.4) 0%, rgba(18, 24, 38, 0.95) 70%, rgba(18, 24, 38, 1) 100%)',
                    padding: '20px 10px',
                    zIndex: 10
                  }}>
                    <div style={{
                      background: 'rgba(251, 191, 36, 0.15)',
                      borderRadius: '50%',
                      padding: '14px',
                      color: 'var(--premium-gold)',
                      marginBottom: '16px',
                      border: '1px solid rgba(251, 191, 36, 0.3)',
                      boxShadow: '0 0 15px var(--premium-glow)'
                    }}>
                      <Lock size={32} />
                    </div>
                    <h3 style={{ fontSize: '1.3rem', color: 'white', marginBottom: '8px' }}>
                      Premium Job Listing Gated
                    </h3>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', maxWidth: '340px', lineHeight: 1.5, marginBottom: '20px' }}>
                      Get instant access to full description, hiring requirements, salaries, and prioritize your profile.
                    </p>
                    
                    {isAuthenticated ? (
                      <button onClick={onOpenPremium} className="btn btn-premium">
                        Upgrade for Access (₹999)
                      </button>
                    ) : (
                      <Link to="/login" className="btn btn-primary" style={{ padding: '8px 24px' }}>
                        Login to Subscribe
                      </Link>
                    )}
                  </div>
                </div>
              ) : (
                /* Unlocked Details Block */
                <div>
                  <div style={{ marginBottom: '24px' }}>
                    <h4 style={{ fontSize: '1.05rem', color: 'white', marginBottom: '10px' }}>Job Description</h4>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', lineHeight: '1.6', whiteSpace: 'pre-wrap' }}>
                      {selectedJob.description}
                    </p>
                  </div>

                  <div style={{ marginBottom: '30px' }}>
                    <h4 style={{ fontSize: '1.05rem', color: 'white', marginBottom: '10px' }}>Requirements</h4>
                    <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      {getRequirementsList(selectedJob.requirements).map((req, i) => (
                        <li key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', fontSize: '0.95rem', color: 'var(--text-muted)' }}>
                          <span style={{ color: 'var(--primary)', fontWeight: 'bold', marginTop: '2px' }}>•</span>
                          <span>{req}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Application Button Gating */}
                  {user && user.role === 'admin' ? (
                    <div style={{
                      background: 'rgba(99, 102, 241, 0.1)',
                      border: '1px solid rgba(99, 102, 241, 0.2)',
                      padding: '16px',
                      borderRadius: 'var(--radius-sm)',
                      color: 'var(--text-muted)',
                      textAlign: 'center',
                      fontSize: '0.9rem'
                    }}>
                      Logged in as Administrator. Use the Admin Dashboard to review applications.
                    </div>
                  ) : appliedJobIds.has(selectedJob.id) ? (
                    <button disabled className="btn btn-secondary" style={{ width: '100%', cursor: 'not-allowed', background: 'rgba(16, 185, 129, 0.12)', color: 'var(--success)', border: '1px solid rgba(16, 185, 129, 0.25)' }}>
                      <Check size={18} />
                      Application Submitted
                    </button>
                  ) : (
                    <button 
                      onClick={() => {
                        if (isAuthenticated) {
                          setShowApplyModal(true);
                        } else {
                          navigate('/login');
                        }
                      }}
                      className="btn btn-primary" 
                      style={{ width: '100%', padding: '12px' }}
                    >
                      Apply For Job
                    </button>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Apply Modal */}
      {showApplyModal && selectedJob && (
        <div className="modal-overlay">
          <div className="modal-content glass-panel" style={{ background: '#121826' }}>
            <button 
              onClick={() => setShowApplyModal(false)}
              style={{ position: 'absolute', top: '20px', right: '20px', background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}
            >
              <X size={20} />
            </button>

            <h3 style={{ fontSize: '1.4rem', marginBottom: '6px' }}>Apply to {selectedJob.company}</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '24px' }}>
              Role: <strong>{selectedJob.title}</strong>
            </p>

            {applyError && (
              <div style={{ color: 'var(--danger)', background: 'rgba(239, 68, 68, 0.1)', padding: '12px', borderRadius: 'var(--radius-sm)', fontSize: '0.85rem', marginBottom: '16px' }}>
                {applyError}
              </div>
            )}

            <form onSubmit={handleApplySubmit}>
              <div className="form-group">
                <label className="form-label">Resume Link / portfolio URL</label>
                <input
                  type="url"
                  required
                  placeholder="https://drive.google.com/file/d/... or https://portfolio.com/resume.pdf"
                  className="form-control"
                  value={resumeUrl}
                  onChange={(e) => setResumeUrl(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Short Cover Letter / Cover Statement</label>
                <textarea
                  required
                  rows={5}
                  placeholder="Briefly describe why you are a good fit for this role..."
                  className="form-control"
                  style={{ resize: 'vertical' }}
                  value={coverLetter}
                  onChange={(e) => setCoverLetter(e.target.value)}
                />
              </div>

              <div style={{ display: 'flex', gap: '12px' }}>
                <button type="button" onClick={() => setShowApplyModal(false)} className="btn btn-secondary" style={{ flex: 1 }}>
                  Cancel
                </button>
                <button type="submit" disabled={applying} className="btn btn-primary" style={{ flex: 2 }}>
                  {applying ? (
                    <span className="spinner" style={{ width: '18px', height: '18px' }}></span>
                  ) : (
                    <>
                      <Send size={16} />
                      Submit Application
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Styles for responsive splitscreen */}
      <style>{`
        @media (max-width: 900px) {
          .jobs-split-container {
            grid-template-columns: 1fr !important;
          }
          .jobs-details-col {
            position: fixed !important;
            top: 0 !important;
            right: 0 !important;
            width: 100vw !important;
            height: 100vh !important;
            max-height: 100vh !important;
            z-index: 1000 !important;
            border-radius: 0 !important;
            border: none !important;
            background: #0b0f19 !important;
          }
        }
      `}</style>
    </div>
  );
}
