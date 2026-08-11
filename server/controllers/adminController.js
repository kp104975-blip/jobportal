const User = require('../models/User');
const Job = require('../models/Job');
const Application = require('../models/Application');
const Payment = require('../models/Payment');

// Get overall site metrics for Admin Dashboard
const getDashboardStats = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments({ role: 'candidate' });
    const totalVerifiedUsers = await User.countDocuments({ role: 'candidate', isVerified: 1 });
    const totalPremiumUsers = await User.countDocuments({ role: 'candidate', isPremium: 1 });
    const totalJobs = await Job.countDocuments();
    const totalApplications = await Application.countDocuments();
    
    // Aggregate payment sums (in paise)
    const earnings = await Payment.aggregate([
      { $match: { status: 'Captured' } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);

    const totalEarningsPaise = earnings.length > 0 ? earnings[0].total : 0;
    const totalEarningsINR = Math.round(totalEarningsPaise / 100);

    res.status(200).json({
      stats: {
        totalUsers,
        totalVerifiedUsers,
        totalPremiumUsers,
        totalJobs,
        totalApplications,
        totalEarnings: totalEarningsINR
      }
    });
  } catch (error) {
    console.error('Error fetching admin statistics:', error);
    res.status(500).json({ message: 'Failed to retrieve dashboard metrics.' });
  }
};

// Fetch list of registered candidates
const getUsers = async (req, res) => {
  try {
    const users = await User.find({ role: { $ne: 'admin' } }).sort({ createdAt: -1 });
    const formattedUsers = users.map((u) => {
      const uObj = u.toObject();
      return {
        id: uObj._id,
        name: uObj.name,
        email: uObj.email,
        role: uObj.role,
        isPremium: uObj.isPremium,
        isVerified: uObj.isVerified,
        createdAt: uObj.createdAt
      };
    });
    res.status(200).json(formattedUsers);
  } catch (error) {
    console.error('Error fetching users list:', error);
    res.status(500).json({ message: 'Failed to retrieve user accounts.' });
  }
};

// Toggle candidate's premium access manually
const toggleUserPremium = async (req, res) => {
  const userId = req.params.id;
  const { isPremium } = req.body; // should be boolean or 0/1

  const newPremiumVal = isPremium ? 1 : 0;

  try {
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User account not found.' });
    }

    user.isPremium = newPremiumVal;
    await user.save();
    
    // Log a simulated payment receipt if toggled to premium manually
    if (newPremiumVal === 1) {
      const newPayment = new Payment({
        userId,
        orderId: 'order_manual_' + Date.now(),
        paymentId: 'pay_manual_' + Date.now(),
        amount: 99900,
        currency: 'INR',
        status: 'Captured'
      });
      await newPayment.save();
    }

    res.status(200).json({ message: 'User subscription status updated successfully.' });
  } catch (error) {
    console.error('Error updating user premium status:', error);
    res.status(500).json({ message: 'Failed to alter user subscription state.' });
  }
};

// Delete a user
const deleteUser = async (req, res) => {
  const userId = req.params.id;

  try {
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    await User.findByIdAndDelete(userId);
    
    // Cascading delete applications
    await Application.deleteMany({ candidateId: userId });
    
    res.status(200).json({ message: 'User deleted successfully.' });
  } catch (error) {
    console.error('Error deleting user:', error);
    res.status(500).json({ message: 'Failed to delete user.' });
  }
};

module.exports = {
  getDashboardStats,
  getUsers,
  toggleUserPremium,
  deleteUser
};
