const Application = require('../models/Application');
const Job = require('../models/Job');
const User = require('../models/User');

// Apply to a job (Candidate only)
const applyToJob = async (req, res) => {
  const jobId = req.params.jobId;
  const { resumeUrl, coverLetter } = req.body;
  const candidateId = req.user.id;

  if (!resumeUrl || !coverLetter) {
    return res.status(400).json({ message: 'Resume URL and Cover Letter are required.' });
  }

  try {
    // 1. Check if job exists
    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({ message: 'Job not found.' });
    }

    // 2. Check if job is premium and candidate is not premium
    if (job.isPremium === 1) {
      const user = await User.findById(candidateId);
      if (!user || user.isPremium !== 1) {
        return res.status(403).json({ message: 'Applying to this premium job requires a premium subscription.' });
      }
    }

    // 3. Check if already applied
    const existingApp = await Application.findOne({ jobId, candidateId });
    if (existingApp) {
      return res.status(400).json({ message: 'You have already applied to this job.' });
    }

    // 4. Create application
    const newApp = new Application({
      jobId,
      candidateId,
      resumeUrl,
      coverLetter,
      status: 'Pending'
    });
    await newApp.save();

    res.status(201).json({ message: 'Application submitted successfully.' });
  } catch (error) {
    console.error('Error applying to job:', error);
    res.status(500).json({ message: 'Failed to submit application.' });
  }
};

// Get candidate's own applications
const getCandidateApplications = async (req, res) => {
  const candidateId = req.user.id;

  try {
    const apps = await Application.find({ candidateId })
      .populate('jobId')
      .sort({ appliedAt: -1 });

    const formattedApps = apps.map((app) => {
      const appObj = app.toObject();
      const job = appObj.jobId || {};
      return {
        id: appObj._id,
        jobId: job._id,
        candidateId: appObj.candidateId,
        resumeUrl: appObj.resumeUrl,
        coverLetter: appObj.coverLetter,
        status: appObj.status,
        appliedAt: appObj.appliedAt,
        title: job.title || 'Unknown Role',
        company: job.company || 'Unknown Company',
        location: job.location || 'Unknown Location',
        type: job.type || 'Full-time',
        isPremium: job.isPremium || 0
      };
    });

    res.status(200).json(formattedApps);
  } catch (error) {
    console.error('Error fetching candidate applications:', error);
    res.status(500).json({ message: 'Failed to retrieve applications.' });
  }
};

// Get applications for a specific job (Admin only)
const getJobApplications = async (req, res) => {
  const jobId = req.params.jobId;

  try {
    const apps = await Application.find({ jobId })
      .populate('candidateId')
      .sort({ appliedAt: -1 });

    const formattedApps = apps.map((app) => {
      const appObj = app.toObject();
      const user = appObj.candidateId || {};
      return {
        id: appObj._id,
        jobId: appObj.jobId,
        candidateId: user._id,
        resumeUrl: appObj.resumeUrl,
        coverLetter: appObj.coverLetter,
        status: appObj.status,
        appliedAt: appObj.appliedAt,
        candidateName: user.name || 'Unknown Candidate',
        candidateEmail: user.email || 'Unknown Email',
        candidateIsPremium: user.isPremium || 0
      };
    });

    res.status(200).json(formattedApps);
  } catch (error) {
    console.error('Error fetching job applications:', error);
    res.status(500).json({ message: 'Failed to retrieve applications for this job.' });
  }
};

// Get all applications (Admin only)
const getAllApplicationsAdmin = async (req, res) => {
  try {
    const apps = await Application.find({})
      .populate('jobId')
      .populate('candidateId')
      .sort({ appliedAt: -1 });

    const formattedApps = apps.map((app) => {
      const appObj = app.toObject();
      const job = appObj.jobId || {};
      const user = appObj.candidateId || {};
      return {
        id: appObj._id,
        jobId: job._id,
        candidateId: user._id,
        resumeUrl: appObj.resumeUrl,
        coverLetter: appObj.coverLetter,
        status: appObj.status,
        appliedAt: appObj.appliedAt,
        title: job.title || 'Unknown Role',
        company: job.company || 'Unknown Company',
        isPremium: job.isPremium || 0,
        candidateName: user.name || 'Unknown Candidate',
        candidateEmail: user.email || 'Unknown Email'
      };
    });

    res.status(200).json(formattedApps);
  } catch (error) {
    console.error('Error fetching all applications:', error);
    res.status(500).json({ message: 'Failed to retrieve applications.' });
  }
};

// Update application status (Admin only)
const updateApplicationStatus = async (req, res) => {
  const appId = req.params.id;
  const { status } = req.body; // 'Pending', 'Shortlisted', 'Rejected'

  if (!status || !['Pending', 'Shortlisted', 'Rejected'].includes(status)) {
    return res.status(400).json({ message: 'Valid status (Pending, Shortlisted, Rejected) is required.' });
  }

  try {
    const app = await Application.findById(appId);
    if (!app) {
      return res.status(404).json({ message: 'Application not found.' });
    }

    app.status = status;
    await app.save();

    res.status(200).json({ message: `Application status updated to ${status}.` });
  } catch (error) {
    console.error('Error updating application status:', error);
    res.status(500).json({ message: 'Failed to update application status.' });
  }
};

module.exports = {
  applyToJob,
  getCandidateApplications,
  getJobApplications,
  getAllApplicationsAdmin,
  updateApplicationStatus
};
