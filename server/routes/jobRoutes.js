const express = require('express');
const router = express.Router();
const {
  getAllJobs,
  getJobById,
  createJob,
  updateJob,
  deleteJob
} = require('../controllers/jobController');
const {
  authenticateToken,
  optionalAuthenticateToken,
  requireAdmin
} = require('../middleware/authMiddleware');

router.get('/', optionalAuthenticateToken, getAllJobs);
router.get('/:id', optionalAuthenticateToken, getJobById);
router.post('/', authenticateToken, requireAdmin, createJob);
router.put('/:id', authenticateToken, requireAdmin, updateJob);
router.delete('/:id', authenticateToken, requireAdmin, deleteJob);

module.exports = router;
