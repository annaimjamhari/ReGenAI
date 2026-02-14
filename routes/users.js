const express = require('express');
const { body, validationResult } = require('express-validator');
const { User } = require('../models');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Get current user profile
router.get('/profile',
  authenticateToken,
  async (req, res) => {
    try {
      res.json({
        user: req.user.toJSON()
      });
    } catch (error) {
      console.error('Profile error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }
);

// Update user profile
router.put('/profile',
  authenticateToken,
  [
    body('email').optional().isEmail().withMessage('Valid email is required'),
    body('kirimchat_webhook_url').optional().isURL().withMessage('KirimChat webhook URL must be valid'),
    body('crm_webhook_url').optional().isURL().withMessage('CRM webhook URL must be valid')
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ 
          error: 'Validation failed', 
          details: errors.array() 
        });
      }

      const user = req.user;
      const { email, kirimchat_webhook_url, crm_webhook_url } = req.body;

      if (email !== undefined) user.email = email;
      if (kirimchat_webhook_url !== undefined) user.kirimchat_webhook_url = kirimchat_webhook_url;
      if (crm_webhook_url !== undefined) user.crm_webhook_url = crm_webhook_url;

      await user.save();

      res.json({
        message: 'Profile updated successfully',
        user: user.toJSON()
      });

    } catch (error) {
      console.error('Profile update error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }
);

// Change password
router.put('/change-password',
  authenticateToken,
  [
    body('currentPassword').isString().isLength({ min: 6 }).withMessage('Current password is required'),
    body('newPassword').isString().isLength({ min: 6 }).withMessage('New password must be at least 6 characters')
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ 
          error: 'Validation failed', 
          details: errors.array() 
        });
      }

      const { currentPassword, newPassword } = req.body;
      const user = req.user;

      // Validate current password
      const isValidPassword = await user.validatePassword(currentPassword);
      if (!isValidPassword) {
        return res.status(401).json({ error: 'Current password is incorrect' });
      }

      // Update password
      user.password_hash = newPassword;
      await user.save();

      res.json({ message: 'Password changed successfully' });

    } catch (error) {
      console.error('Password change error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }
);

// Get user dashboard data
router.get('/dashboard',
  authenticateToken,
  async (req, res) => {
    try {
      const { Contact, Message } = require('../models');
      
      const totalContacts = await Contact.count({
        where: { user_id: req.user.id }
      });

      const totalMessages = await Message.count({
        where: { user_id: req.user.id }
      });

      const recentMessages = await Message.count({
        where: {
          user_id: req.user.id,
          created_at: {
            [require('sequelize').Op.gte]: new Date(Date.now() - 24 * 60 * 60 * 1000) // Last 24 hours
          }
        }
      });

      const recentContacts = await Contact.findAll({
        where: { user_id: req.user.id },
        include: [{
          model: Message,
          as: 'messages',
          attributes: ['id', 'direction', 'content', 'timestamp'],
          limit: 1,
          order: [['timestamp', 'DESC']]
        }],
        order: [['last_message_at', 'DESC']],
        limit: 5
      });

      res.json({
        stats: {
          totalContacts,
          totalMessages,
          recentMessages
        },
        recentContacts
      });

    } catch (error) {
      console.error('Dashboard error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }
);

module.exports = router;