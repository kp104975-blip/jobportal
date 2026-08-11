const express = require('express');
const router = express.Router();
const {
  applyToJob,
  getCandidateApplications,
  getJobApplications,
  getAllApplicationsAdmin,
  updateApplicationStatus
} = require('../controllers/applicationController');
const {
  authenticateToken,
  requireAdmin
} = require('../middleware/authMiddleware');

router.post('/apply/:jobId', authenticateToken, applyToJob);
router.get('/', authenticateToken, getCandidateApplications);
router.get('/admin/all', authenticateToken, requireAdmin, getAllApplicationsAdmin);
router.get('/admin/job/:jobId', authenticateToken, requireAdmin, getJobApplications);
router.put('/admin/:id/status', authenticateToken, requireAdmin, updateApplicationStatus);

module.exports = router;
