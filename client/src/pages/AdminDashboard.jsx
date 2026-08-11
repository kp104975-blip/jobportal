import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  BarChart3, Plus, Trash2, Edit, Users, Briefcase, FileText, 
  Check, X, Crown, DollarSign, Settings, Trash, MapPin
} from 'lucide-react';

export default function AdminDashboard() {
  const { getAuthHeaders, API_BASE_URL } = useAuth();
  
  const [activeTab, setActiveTab] = useState('overview');
  
  // States
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalVerifiedUsers: 0,
    totalPremiumUsers: 0,
    totalJobs: 0,
    totalApplications: 0,
    totalEarnings: 0
  });
  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [users, setUsers] = useState([]);
  
  // Loading states
  const [loadingStats, setLoadingStats] = useState(true);
  const [loadingJobs, setLoadingJobs] = useState(false);
  const [loadingApps, setLoadingApps] = useState(false);
  const [loadingUsers, setLoadingUsers] = useState(false);

  // Job Editor Modal States
  const [showJobModal, setShowJobModal] = useState(false);
  const [editingJob, setEditingJob] = useState(null); // null for new job, job object for editing
  const [jobTitle, setJobTitle] = useState('');
  const [jobCompany, setJobCompany] = useState('');
  const [jobLocation, setJobLocation] = useState('');
  const [jobType, setJobType] = useState('Full-time');
  const [jobSalary, setJobSalary] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [jobRequirements, setJobRequirements] = useState('');
  const [jobIsPremium, setJobIsPremium] = useState(false);
  const [jobSubmitting, setJobSubmitting] = useState(false);

  // Fetch Stats
  const fetchStats = async () => {
    setLoadingStats(true);
    try {
      const response = await fetch(`${API_BASE_URL}/admin/stats`, {
        headers: getAuthHeaders()
      });
      const data = await response.json();
      if (response.ok) {
        setStats(data.stats);
      }
    } catch (e) {
      console.error('Error fetching admin statistics:', e);
    } finally {
      setLoadingStats(false);
    }
  };

  // Fetch Jobs
  const fetchJobs = async () => {
    setLoadingJobs(true);
    try {
      const response = await fetch(`${API_BASE_URL}/jobs`, {
        headers: getAuthHeaders() // Admin bypasses gating
      });
      const data = await response.json();
      if (response.ok) {
        setJobs(data);
      }
    } catch (e) {
      console.error('Error fetching admin jobs:', e);
    } finally {
      setLoadingJobs(false);
    }
  };

  // Fetch Applications
  const fetchApplications = async () => {
    setLoadingApps(true);
    try {
      const response = await fetch(`${API_BASE_URL}/applications/admin/all`, {
        headers: getAuthHeaders()
      });
      const data = await response.json();
      if (response.ok) {
        setApplications(data);
      }
    } catch (e) {
      console.error('Error fetching applications:', e);
    } finally {
      setLoadingApps(false);
    }
  };

  // Fetch Users
  const fetchUsers = async () => {
    setLoadingUsers(true);
    try {
      const response = await fetch(`${API_BASE_URL}/admin/users`, {
        headers: getAuthHeaders()
      });
      const data = await response.json();
      if (response.ok) {
        setUsers(data);
      }
    } catch (e) {
      console.error('Error fetching users:', e);
    } finally {
      setLoadingUsers(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  // Fetch tab-specific data on activation
  useEffect(() => {
    if (activeTab === 'overview') fetchStats();
    if (activeTab === 'jobs') fetchJobs();
    if (activeTab === 'applications') fetchApplications();
    if (activeTab === 'users') fetchUsers();
  }, [activeTab]);

  // Open job modal for editing or new
  const openJobModal = (job = null) => {
    if (job) {
      setEditingJob(job);
      setJobTitle(job.title);
      setJobCompany(job.company);
      setJobLocation(job.location);
      setJobType(job.type);
      setJobSalary(job.salary);
      setJobDescription(job.description);
      
      // Parse requirements JSON
      try {
        const reqs = JSON.parse(job.requirements);
        setJobRequirements(reqs.join(', '));
      } catch (e) {
        setJobRequirements(job.requirements || '');
      }
      setJobIsPremium(job.isPremium === 1);
    } else {
      setEditingJob(null);
      setJobTitle('');
      setJobCompany('');
      setJobLocation('');
      setJobType('Full-time');
      setJobSalary('');
      setJobDescription('');
      setJobRequirements('');
      setJobIsPremium(false);
    }
    setShowJobModal(true);
  };

  // Submit Job (Create/Edit)
  const handleJobSubmit = async (e) => {
    e.preventDefault();
    if (!jobTitle || !jobCompany || !jobLocation || !jobSalary || !jobDescription) {
      alert('Please fill out all standard fields.');
      return;
    }

    setJobSubmitting(true);
    const reqsArray = jobRequirements.split(',').map(r => r.trim()).filter(Boolean);

    const jobData = {
      title: jobTitle,
      company: jobCompany,
      location: jobLocation,
      type: jobType,
      salary: jobSalary,
      description: jobDescription,
      requirements: reqsArray,
      isPremium: jobIsPremium
    };

    try {
      const url = editingJob 
        ? `${API_BASE_URL}/jobs/${editingJob.id}`
        : `${API_BASE_URL}/jobs`;
      const method = editingJob ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method: method,
        headers: getAuthHeaders(),
        body: JSON.stringify(jobData)
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Failed to save job details.');
      }

      alert(editingJob ? 'Job updated successfully!' : 'Job created successfully!');
      setShowJobModal(false);
      fetchJobs();
    } catch (err) {
      alert(err.message);
    } finally {
      setJobSubmitting(false);
    }
  };

  // Delete Job
  const handleDeleteJob = async (jobId) => {
    if (!window.confirm('Are you sure you want to delete this job vacancy listing? All linked applications will also be deleted.')) {
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/jobs/${jobId}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
      });
      if (response.ok) {
        setJobs(jobs.filter(j => j.id !== jobId));
      } else {
        alert('Failed to delete job.');
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Modify Application Status
  const handleUpdateAppStatus = async (appId, newStatus) => {
    try {
      const response = await fetch(`${API_BASE_URL}/applications/admin/${appId}/status`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify({ status: newStatus })
      });
      if (response.ok) {
        setApplications(applications.map(app => 
          app.id === appId ? { ...app, status: newStatus } : app
        ));
      } else {
        alert('Failed to update status.');
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Toggle user premium status
  const handleToggleUserPremium = async (userId, currentPremium) => {
    const targetVal = !currentPremium;
    try {
      const response = await fetch(`${API_BASE_URL}/admin/users/${userId}/premium`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify({ isPremium: targetVal })
      });

      if (response.ok) {
        setUsers(users.map(u => 
          u.id === userId ? { ...u, isPremium: targetVal ? 1 : 0 } : u
        ));
      } else {
        alert('Failed to upgrade user subscription.');
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Delete User
  const handleDeleteUser = async (userId) => {
    if (!window.confirm('Are you sure you want to delete this user profile? All application history will be permanently deleted.')) {
      return;
    }
    try {
      const response = await fetch(`${API_BASE_URL}/admin/users/${userId}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
      });
      if (response.ok) {
        setUsers(users.filter(u => u.id !== userId));
      } else {
        alert('Failed to delete user.');
      }
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '2rem', marginBottom: '4px' }}>Admin Management Suite</h1>
          <p style={{ color: 'var(--text-muted)' }}>Configure jobs, review pipeline applications, and manage candidate accounts.</p>
        </div>
        {activeTab === 'jobs' && (
          <button onClick={() => openJobModal()} className="btn btn-primary">
            <Plus size={18} />
            Post New Job
          </button>
        )}
      </div>

      {/* Tab selection */}
      <div style={{
        display: 'flex',
        borderBottom: '1px solid var(--border-color)',
        marginBottom: '32px',
        gap: '24px',
        overflowX: 'auto',
        paddingBottom: '4px'
      }}>
        {[
          { id: 'overview', label: 'Overview', icon: <BarChart3 size={16} /> },
          { id: 'jobs', label: 'Manage Jobs', icon: <Briefcase size={16} /> },
          { id: 'applications', label: 'Job Applications', icon: <FileText size={16} /> },
          { id: 'users', label: 'User Directory', icon: <Users size={16} /> }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              background: 'none',
              border: 'none',
              color: activeTab === tab.id ? 'var(--primary)' : 'var(--text-muted)',
              borderBottom: activeTab === tab.id ? '2px solid var(--primary)' : '2px solid transparent',
              padding: '12px 6px',
              fontWeight: activeTab === tab.id ? 700 : 500,
              cursor: 'pointer',
              transition: 'var(--transition)',
              whiteSpace: 'nowrap'
            }}
          >
            {tab.icon}
            {tab.label}
          </button>
        ))}
      </div>

      {/* TAB CONTENT: Overview */}
      {activeTab === 'overview' && (
        <div>
          {loadingStats ? (
            <div style={{ display: 'flex', justifyContent: 'center', padding: '60px 0' }}><span className="spinner"></span></div>
          ) : (
            <>
              {/* Stat Cards Grid */}
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                gap: '20px',
                marginBottom: '40px'
              }}>
                {[
                  { title: 'Total Registered Candidates', count: stats.totalUsers, desc: 'Verified: ' + stats.totalVerifiedUsers, color: 'var(--primary)' },
                  { title: 'Premium Subscribers', count: stats.totalPremiumUsers, desc: 'Paid membership plans', color: 'var(--premium-gold)', icon: <Crown size={16} fill="var(--premium-gold)" /> },
                  { title: 'Total Job Openings', count: stats.totalJobs, desc: 'Regular and premium listings', color: 'var(--secondary)' },
                  { title: 'Job Application Pipelines', count: stats.totalApplications, desc: 'Submitted by candidates', color: 'var(--success)' },
                ].map((stat, i) => (
                  <div key={i} className="glass-panel" style={{ padding: '24px', borderRadius: 'var(--radius-md)', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)', fontSize: '0.85rem', fontWeight: 600 }}>
                      <span>{stat.title}</span>
                      {stat.icon}
                    </div>
                    <div style={{ fontSize: '2rem', fontWeight: 800, color: 'white' }}>{stat.count}</div>
                    <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>{stat.desc}</div>
                  </div>
                ))}
              </div>

              {/* Earnings panel */}
              <div className="glass-panel" style={{
                borderRadius: 'var(--radius-lg)',
                padding: '40px',
                textAlign: 'center',
                background: 'linear-gradient(135deg, rgba(251, 191, 36, 0.05), rgba(18, 24, 38, 0.8))',
                border: '1px solid rgba(251, 191, 36, 0.15)',
                marginBottom: '40px'
              }}>
                <div style={{
                  background: 'rgba(251, 191, 36, 0.12)',
                  width: '64px',
                  height: '64px',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 16px auto',
                  color: 'var(--premium-gold)'
                }}>
                  <DollarSign size={32} />
                </div>
                <h3 style={{ fontSize: '1.2rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '8px' }}>
                  Total Platform Earnings
                </h3>
                <div style={{ fontSize: '3rem', fontWeight: 800, color: 'white' }}>
                  ₹{stats.totalEarnings?.toLocaleString('en-IN') || 0}
                </div>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', maxWidth: '400px', margin: '8px auto 0 auto' }}>
                  Total revenue collected from candidate premium memberships. Funds are directly routed to the admin Razorpay account merchant node.
                </p>
              </div>
            </>
          )}
        </div>
      )}

      {/* TAB CONTENT: Jobs Manager */}
      {activeTab === 'jobs' && (
        <div className="glass-panel" style={{ borderRadius: 'var(--radius-md)', padding: '24px', overflowX: 'auto' }}>
          {loadingJobs ? (
            <div style={{ display: 'flex', justifyContent: 'center', padding: '40px 0' }}><span className="spinner"></span></div>
          ) : jobs.length === 0 ? (
            <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '40px 0' }}>No jobs active. Click Post New Job to start.</div>
          ) : (
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '700px' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                  <th style={{ padding: '12px 16px' }}>Role Title</th>
                  <th style={{ padding: '12px 16px' }}>Company</th>
                  <th style={{ padding: '12px 16px' }}>Location / Type</th>
                  <th style={{ padding: '12px 16px' }}>Salary Range</th>
                  <th style={{ padding: '12px 16px' }}>Tier</th>
                  <th style={{ padding: '12px 16px', textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {jobs.map((job) => (
                  <tr key={job.id} style={{ borderBottom: '1px solid var(--border-color)', fontSize: '0.95rem' }} className="table-row">
                    <td style={{ padding: '16px', fontWeight: 600, color: 'white' }}>{job.title}</td>
                    <td style={{ padding: '16px', color: 'var(--text-muted)' }}>{job.company}</td>
                    <td style={{ padding: '16px' }}>
                      <div style={{ display: 'flex', flexDirection: 'column' }}>
                        <span>{job.location}</span>
                        <span style={{ fontSize: '0.75rem', color: 'var(--primary)' }}>{job.type}</span>
                      </div>
                    </td>
                    <td style={{ padding: '16px', color: 'var(--success)' }}>{job.salary}</td>
                    <td style={{ padding: '16px' }}>
                      {job.isPremium === 1 ? (
                        <span className="badge badge-premium">⭐ Premium</span>
                      ) : (
                        <span className="badge badge-regular">Regular</span>
                      )}
                    </td>
                    <td style={{ padding: '16px', textAlign: 'right' }}>
                      <div style={{ display: 'inline-flex', gap: '12px', justifyContent: 'flex-end' }}>
                        <button 
                          onClick={() => openJobModal(job)} 
                          style={{ background: 'none', border: 'none', color: 'var(--secondary)', cursor: 'pointer' }}
                          title="Edit Job Details"
                        >
                          <Edit size={16} />
                        </button>
                        <button 
                          onClick={() => handleDeleteJob(job.id)} 
                          style={{ background: 'none', border: 'none', color: 'var(--danger)', cursor: 'pointer' }}
                          title="Delete Job"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* TAB CONTENT: Job Applications */}
      {activeTab === 'applications' && (
        <div className="glass-panel" style={{ borderRadius: 'var(--radius-md)', padding: '24px', overflowX: 'auto' }}>
          {loadingApps ? (
            <div style={{ display: 'flex', justifyContent: 'center', padding: '40px 0' }}><span className="spinner"></span></div>
          ) : applications.length === 0 ? (
            <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '40px 0' }}>No applications received yet.</div>
          ) : (
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '900px' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                  <th style={{ padding: '12px 16px' }}>Candidate Details</th>
                  <th style={{ padding: '12px 16px' }}>Target Role / Company</th>
                  <th style={{ padding: '12px 16px' }}>Cover Letter Statement</th>
                  <th style={{ padding: '12px 16px' }}>Resume Portfolio</th>
                  <th style={{ padding: '12px 16px' }}>Pipeline Status</th>
                  <th style={{ padding: '12px 16px', textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {applications.map((app) => (
                  <tr key={app.id} style={{ borderBottom: '1px solid var(--border-color)', fontSize: '0.9rem' }}>
                    <td style={{ padding: '16px' }}>
                      <div style={{ display: 'flex', flexDirection: 'column' }}>
                        <span style={{ fontWeight: 600, color: 'white' }}>{app.candidateName}</span>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{app.candidateEmail}</span>
                      </div>
                    </td>
                    <td style={{ padding: '16px' }}>
                      <div style={{ display: 'flex', flexDirection: 'column' }}>
                        <span style={{ fontWeight: 500, color: 'white' }}>{app.title}</span>
                        <span style={{ fontSize: '0.75rem', color: 'var(--primary)' }}>{app.company}</span>
                      </div>
                    </td>
                    <td style={{ padding: '16px', maxWidth: '280px', color: 'var(--text-muted)' }}>
                      <div style={{ maxHeight: '60px', overflowY: 'auto', fontSize: '0.8rem', whiteSpace: 'pre-wrap', lineHeight: '1.4' }}>
                        {app.coverLetter}
                      </div>
                    </td>
                    <td style={{ padding: '16px' }}>
                      <a 
                        href={app.resumeUrl} 
                        target="_blank" 
                        rel="noopener noreferrer" 
                        style={{ color: 'var(--secondary)', textDecoration: 'underline', fontWeight: 500 }}
                      >
                        Open Resume Link
                      </a>
                    </td>
                    <td style={{ padding: '16px' }}>
                      <span className="badge" style={{
                        background: app.status === 'Shortlisted' ? 'rgba(16, 185, 129, 0.1)' : (app.status === 'Rejected' ? 'rgba(239, 68, 68, 0.1)' : 'rgba(245, 158, 11, 0.1)'),
                        color: app.status === 'Shortlisted' ? 'var(--success)' : (app.status === 'Rejected' ? 'var(--danger)' : 'var(--warning)'),
                        border: '1px solid rgba(255, 255, 255, 0.05)'
                      }}>
                        {app.status}
                      </span>
                    </td>
                    <td style={{ padding: '16px', textAlign: 'right' }}>
                      <div style={{ display: 'inline-flex', gap: '8px' }}>
                        <button
                          onClick={() => handleUpdateAppStatus(app.id, 'Shortlisted')}
                          style={{
                            background: 'rgba(16, 185, 129, 0.15)',
                            border: '1px solid rgba(16, 185, 129, 0.3)',
                            color: 'var(--success)',
                            borderRadius: '4px',
                            padding: '4px 8px',
                            cursor: 'pointer',
                            fontSize: '0.75rem',
                            fontWeight: 600
                          }}
                        >
                          Shortlist
                        </button>
                        <button
                          onClick={() => handleUpdateAppStatus(app.id, 'Rejected')}
                          style={{
                            background: 'rgba(239, 68, 68, 0.15)',
                            border: '1px solid rgba(239, 68, 68, 0.3)',
                            color: 'var(--danger)',
                            borderRadius: '4px',
                            padding: '4px 8px',
                            cursor: 'pointer',
                            fontSize: '0.75rem',
                            fontWeight: 600
                          }}
                        >
                          Reject
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* TAB CONTENT: User Directory */}
      {activeTab === 'users' && (
        <div className="glass-panel" style={{ borderRadius: 'var(--radius-md)', padding: '24px', overflowX: 'auto' }}>
          {loadingUsers ? (
            <div style={{ display: 'flex', justifyContent: 'center', padding: '40px 0' }}><span className="spinner"></span></div>
          ) : (
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '700px' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                  <th style={{ padding: '12px 16px' }}>Candidate Name</th>
                  <th style={{ padding: '12px 16px' }}>Email Address</th>
                  <th style={{ padding: '12px 16px' }}>Email Verified</th>
                  <th style={{ padding: '12px 16px' }}>Premium Subscription</th>
                  <th style={{ padding: '12px 16px', textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((item) => (
                  <tr key={item.id} style={{ borderBottom: '1px solid var(--border-color)', fontSize: '0.95rem' }}>
                    <td style={{ padding: '16px', fontWeight: 600, color: 'white' }}>{item.name}</td>
                    <td style={{ padding: '16px', color: 'var(--text-muted)' }}>{item.email}</td>
                    <td style={{ padding: '16px' }}>
                      {item.isVerified === 1 ? (
                        <span style={{ color: 'var(--success)', fontWeight: 600 }}>Verified</span>
                      ) : (
                        <span style={{ color: 'var(--text-muted)' }}>Pending</span>
                      )}
                    </td>
                    <td style={{ padding: '16px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        {item.isPremium === 1 ? (
                          <span style={{ color: 'var(--premium-gold)', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '4px' }}>
                            <Crown size={14} fill="var(--premium-gold)" />
                            Premium active
                          </span>
                        ) : (
                          <span style={{ color: 'var(--text-muted)' }}>Standard</span>
                        )}
                      </div>
                    </td>
                    <td style={{ padding: '16px', textAlign: 'right' }}>
                      <div style={{ display: 'inline-flex', gap: '12px', justifyContent: 'flex-end' }}>
                        <button
                          onClick={() => handleToggleUserPremium(item.id, item.isPremium === 1)}
                          style={{
                            background: 'rgba(255,255,255,0.05)',
                            border: '1px solid var(--border-color)',
                            color: item.isPremium === 1 ? 'var(--text-muted)' : 'var(--premium-gold)',
                            borderRadius: '4px',
                            padding: '4px 10px',
                            cursor: 'pointer',
                            fontSize: '0.8rem',
                            fontWeight: 600
                          }}
                        >
                          {item.isPremium === 1 ? 'Revoke Premium' : 'Grant Premium'}
                        </button>
                        <button 
                          onClick={() => handleDeleteUser(item.id)}
                          style={{ background: 'none', border: 'none', color: 'var(--danger)', cursor: 'pointer' }}
                          title="Delete User"
                        >
                          <Trash size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* Job Create/Edit Form Modal */}
      {showJobModal && (
        <div className="modal-overlay">
          <div className="modal-content glass-panel" style={{ width: '90%', maxWidth: '600px', background: '#121826' }}>
            <button 
              onClick={() => setShowJobModal(false)}
              style={{ position: 'absolute', top: '20px', right: '20px', background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}
            >
              <X size={20} />
            </button>

            <h3 style={{ fontSize: '1.5rem', marginBottom: '20px' }}>
              {editingJob ? 'Edit Job Opening' : 'Post New Job Vacancy'}
            </h3>

            <form onSubmit={handleJobSubmit} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }} className="modal-form-grid">
              
              <div className="form-group" style={{ gridColumn: 'span 2' }}>
                <label className="form-label">Job Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Lead Staff React Architect"
                  className="form-control"
                  value={jobTitle}
                  onChange={(e) => setJobTitle(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Company Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Google India"
                  className="form-control"
                  value={jobCompany}
                  onChange={(e) => setJobCompany(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Location</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Bangalore, India (Hybrid)"
                  className="form-control"
                  value={jobLocation}
                  onChange={(e) => setJobLocation(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Job Schedule Type</label>
                <select 
                  className="form-control" 
                  value={jobType} 
                  onChange={(e) => setJobType(e.target.value)}
                  style={{ background: '#131b31' }}
                >
                  <option value="Full-time">Full-time</option>
                  <option value="Part-time">Part-time</option>
                  <option value="Contract">Contract</option>
                  <option value="Remote">Remote</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Salary Range</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. ₹15,00,000 - ₹24,00,000 / year"
                  className="form-control"
                  value={jobSalary}
                  onChange={(e) => setJobSalary(e.target.value)}
                />
              </div>

              <div className="form-group" style={{ gridColumn: 'span 2' }}>
                <label className="form-label">Requirements (Comma separated)</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. React.js, GraphQL, 4+ years Node.js, Agile Methodology"
                  className="form-control"
                  value={jobRequirements}
                  onChange={(e) => setJobRequirements(e.target.value)}
                />
              </div>

              <div className="form-group" style={{ gridColumn: 'span 2' }}>
                <label className="form-label">Job Description</label>
                <textarea
                  required
                  rows={4}
                  placeholder="Detail the core duties, company context, and daily routines..."
                  className="form-control"
                  style={{ resize: 'vertical' }}
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                />
              </div>

              {/* Premium Toggle */}
              <div className="form-group" style={{ gridColumn: 'span 2', display: 'flex', alignItems: 'center', gap: '10px' }}>
                <input
                  type="checkbox"
                  id="premium-toggle"
                  checked={jobIsPremium}
                  onChange={(e) => setJobIsPremium(e.target.checked)}
                  style={{ width: '18px', height: '18px', cursor: 'pointer' }}
                />
                <label htmlFor="premium-toggle" style={{ fontWeight: 600, color: 'white', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Crown size={16} color="var(--premium-gold)" fill={jobIsPremium ? "var(--premium-gold)" : "none"} />
                  Mark as Exclusive Premium Job listing
                </label>
              </div>

              <div style={{ gridColumn: 'span 2', display: 'flex', gap: '12px', marginTop: '12px' }}>
                <button type="button" onClick={() => setShowJobModal(false)} className="btn btn-secondary" style={{ flex: 1 }}>
                  Cancel
                </button>
                <button type="submit" disabled={jobSubmitting} className="btn btn-primary" style={{ flex: 2 }}>
                  {jobSubmitting ? (
                    <span className="spinner" style={{ width: '18px', height: '18px' }}></span>
                  ) : (
                    'Save Job Opening'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Basic Mobile Responsive styles inside Admin Dashboard */}
      <style>{`
        @media (max-width: 600px) {
          .modal-form-grid {
            grid-template-columns: 1fr !important;
          }
          .modal-form-grid > * {
            grid-column: span 1 !important;
          }
        }
      `}</style>

    </div>
  );
}
