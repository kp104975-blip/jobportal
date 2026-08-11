const Job = require('../models/Job');
const User = require('../models/User');

// Helper to check if a user is premium or admin
const checkPremiumAccess = async (user) => {
  if (!user) return false;
  if (user.role === 'admin') return true;

  try {
    const dbUser = await User.findById(user.id);
    return dbUser && dbUser.isPremium === 1;
  } catch (error) {
    return false;
  }
};

// Get all jobs (with premium gating logic)
const getAllJobs = async (req, res) => {
  try {
    const jobs = await Job.find({}).sort({ createdAt: -1 });
    const hasPremiumAccess = await checkPremiumAccess(req.user);

    const gatedJobs = jobs.map((job) => {
      const jobObj = job.toObject();
      if (job.isPremium === 1 && !hasPremiumAccess) {
        // Redact premium details for non-premium users
        return {
          id: jobObj._id,
          title: jobObj.title,
          company: jobObj.company,
          location: jobObj.location,
          type: jobObj.type,
          isPremium: 1,
          createdAt: jobObj.createdAt,
          isLocked: true,
          salary: '🔒 Premium Gated',
          description: 'This is a premium job listing. Subscribe to our premium membership to view full details, requirements, and to apply for this job.',
          requirements: JSON.stringify(['Premium Access Required'])
        };
      }
      // Return full job details with requirements stringified to preserve client-side parsing compatibility
      return {
        ...jobObj,
        id: jobObj._id,
        requirements: JSON.stringify(jobObj.requirements),
        isLocked: false
      };
    });

    res.status(200).json(gatedJobs);
  } catch (error) {
    console.error('Error fetching jobs:', error);
    res.status(500).json({ message: 'Failed to retrieve jobs.' });
  }
};

// Get job by ID (strict premium gating)
const getJobById = async (req, res) => {
  const jobId = req.params.id;

  try {
    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({ message: 'Job not found.' });
    }

    const hasPremiumAccess = await checkPremiumAccess(req.user);
    const jobObj = job.toObject();

    if (job.isPremium === 1 && !hasPremiumAccess) {
      return res.status(403).json({
        message: 'This is a premium job. Please purchase a premium plan to view details and apply.',
        isLocked: true,
        job: {
          id: jobObj._id,
          title: jobObj.title,
          company: jobObj.company,
          location: jobObj.location,
          type: jobObj.type,
          isPremium: 1,
          createdAt: jobObj.createdAt
        }
      });
    }

    res.status(200).json({
      ...jobObj,
      id: jobObj._id,
      requirements: JSON.stringify(jobObj.requirements),
      isLocked: false
    });
  } catch (error) {
    console.error('Error fetching job details:', error);
    res.status(500).json({ message: 'Failed to retrieve job details.' });
  }
};

// Create a job (Admin only)
const createJob = async (req, res) => {
  const { title, company, location, type, salary, description, requirements, isPremium } = req.body;

  if (!title || !company || !location || !type || !salary || !description) {
    return res.status(400).json({ message: 'All standard job fields are required.' });
  }

  // Handle requirements format conversions safely
  let reqsArray = [];
  if (Array.isArray(requirements)) {
    reqsArray = requirements;
  } else if (typeof requirements === 'string') {
    reqsArray = requirements.split(',').map(r => r.trim()).filter(Boolean);
  } else {
    reqsArray = [requirements || 'No specific requirements listed.'];
  }
  
  const premiumVal = isPremium ? 1 : 0;

  try {
    const newJob = new Job({
      title,
      company,
      location,
      type,
      salary,
      description,
      requirements: reqsArray,
      isPremium: premiumVal
    });

    await newJob.save();
    const jobObj = newJob.toObject();

    res.status(201).json({ 
      message: 'Job created successfully.', 
      job: {
        ...jobObj,
        id: jobObj._id,
        requirements: JSON.stringify(jobObj.requirements)
      } 
    });
  } catch (error) {
    console.error('Error creating job:', error);
    res.status(500).json({ message: 'Failed to create job.' });
  }
};

// Update a job (Admin only)
const updateJob = async (req, res) => {
  const jobId = req.params.id;
  const { title, company, location, type, salary, description, requirements, isPremium } = req.body;

  if (!title || !company || !location || !type || !salary || !description) {
    return res.status(400).json({ message: 'All standard job fields are required.' });
  }

  let reqsArray = [];
  if (Array.isArray(requirements)) {
    reqsArray = requirements;
  } else if (typeof requirements === 'string') {
    reqsArray = requirements.split(',').map(r => r.trim()).filter(Boolean);
  } else {
    reqsArray = [requirements || 'No specific requirements listed.'];
  }
    
  const premiumVal = isPremium ? 1 : 0;

  try {
    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({ message: 'Job not found.' });
    }

    job.title = title;
    job.company = company;
    job.location = location;
    job.type = type;
    job.salary = salary;
    job.description = description;
    job.requirements = reqsArray;
    job.isPremium = premiumVal;
    
    await job.save();
    const jobObj = job.toObject();

    res.status(200).json({ 
      message: 'Job updated successfully.', 
      job: {
        ...jobObj,
        id: jobObj._id,
        requirements: JSON.stringify(jobObj.requirements)
      }
    });
  } catch (error) {
    console.error('Error updating job:', error);
    res.status(500).json({ message: 'Failed to update job.' });
  }
};

// Delete a job (Admin only)
const deleteJob = async (req, res) => {
  const jobId = req.params.id;

  try {
    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({ message: 'Job not found.' });
    }

    await Job.findByIdAndDelete(jobId);
    res.status(200).json({ message: 'Job deleted successfully.' });
  } catch (error) {
    console.error('Error deleting job:', error);
    res.status(500).json({ message: 'Failed to delete job.' });
  }
};

module.exports = {
  getAllJobs,
  getJobById,
  createJob,
  updateJob,
  deleteJob
};
