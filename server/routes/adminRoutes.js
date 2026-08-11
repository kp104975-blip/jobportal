const express = require('express');
const router = express.Router();
const {
  getDashboardStats,
  getUsers,
  toggleUserPremium,
  deleteUser
} = require('../controllers/adminController');
const {
  authenticateToken,
  requireAdmin
} = require('../middleware/authMiddleware');

router.get('/stats', authenticateToken, requireAdmin, getDashboardStats);
router.get('/users', authenticateToken, requireAdmin, getUsers);
router.put('/users/:id/premium', authenticateToken, requireAdmin, toggleUserPremium);
router.delete('/users/:id', authenticateToken, requireAdmin, deleteUser);

module.exports = router;
