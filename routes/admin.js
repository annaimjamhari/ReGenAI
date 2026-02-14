const express = require('express');
const { body, query, validationResult } = require('express-validator');
const { User, Contact, Message } = require('../models');
const { authenticateToken, requireRole } = require('../middleware/auth');
const { generateWebhookUrl, generateWebhookSecret } = require('../utils/kirimchat');
const bcrypt = require('bcryptjs');

const router = express.Router();

// Get all users (admin/superadmin only)
router.get('/users',
  authenticateToken,
  requireRole(['admin', 'superadmin']),
  [
    query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
    query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100'),
    query('search').optional().isString().isLength({ min: 1, max: 50 }).withMessage('Search term must be 1-50 characters')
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

      const { page = 1, limit = 50, search } = req.query;
      const offset = (page - 1) * limit;

      const where = {};
      
      // Add search functionality
      if (search) {
        where[require('sequelize').Op.or] = [
          { username: { [require('sequelize').Op.iLike]: `%${search}%` } },
          { email: { [require('sequelize').Op.iLike]: `%${search}%` } }
        ];
      }

      const users = await User.findAndCountAll({
        where,
        attributes: { exclude: ['password_hash'] },
        order: [['created_at', 'DESC']],
        limit: parseInt(limit),
        offset: parseInt(offset)
      });

      res.json({
        users: users.rows,
        pagination: {
          total: users.count,
          page: parseInt(page),
          pages: Math.ceil(users.count / limit)
        }
      });

    } catch (error) {
      console.error('Error fetching users:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }
);

// Create new user (admin/superadmin only)
router.post('/users',
  authenticateToken,
  requireRole(['admin', 'superadmin']),
  [
    body('username').isString().isLength({ min: 3, max: 50 }).withMessage('Username must be 3-50 characters'),
    body('email').isEmail().withMessage('Valid email is required'),
    body('password').isString().isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
    body('role').isIn(['user', 'admin']).withMessage('Role must be user or admin'),
    body('is_active').optional().isBoolean().withMessage('Is active must be boolean')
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

      const { username, email, password, role, is_active = true } = req.body;

      // Check if user already exists
      const existingUser = await User.findOne({
        where: {
          [require('sequelize').Op.or]: [
            { username: username },
            { email: email }
          ]
        }
      });

      if (existingUser) {
        return res.status(409).json({ 
          error: 'User already exists with this username or email' 
        });
      }

      // Create new user
      const user = await User.create({
        username,
        email,
        password_hash: password,
        role,
        is_active
      });

      res.status(201).json({
        message: 'User created successfully',
        user: user.toJSON()
      });

    } catch (error) {
      console.error('Error creating user:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }
);

// Update user (admin/superadmin only)
router.put('/users/:id',
  authenticateToken,
  requireRole(['admin', 'superadmin']),
  [
    body('email').optional().isEmail().withMessage('Valid email is required'),
    body('role').optional().isIn(['user', 'admin']).withMessage('Role must be user or admin'),
    body('is_active').optional().isBoolean().withMessage('Is active must be boolean'),
    body('kirimchat_webhook_url').optional().isURL().withMessage('KirimChat webhook URL must be valid'),
    body('crm_webhook_url').optional().isURL().withMessage('CRM webhook URL must be valid'),
    body('kirimchat_bearer_token').optional().isString().withMessage('KirimChat bearer token must be a string')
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

      const user = await User.findByPk(req.params.id);
      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }

      const { email, role, is_active, kirimchat_webhook_url, crm_webhook_url, kirimchat_bearer_token } = req.body;

      if (email !== undefined) user.email = email;
      if (role !== undefined) user.role = role;
      if (is_active !== undefined) user.is_active = is_active;
      if (kirimchat_webhook_url !== undefined) user.kirimchat_webhook_url = kirimchat_webhook_url;
      if (crm_webhook_url !== undefined) user.crm_webhook_url = crm_webhook_url;
      if (kirimchat_bearer_token !== undefined) user.kirimchat_bearer_token = kirimchat_bearer_token;

      await user.save();

      res.json({
        message: 'User updated successfully',
        user: user.toJSON()
      });

    } catch (error) {
      console.error('Error updating user:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }
);

// Reset user password (admin/superadmin only)
router.post('/users/:id/reset-password',
  authenticateToken,
  requireRole(['admin', 'superadmin']),
  [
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

      const user = await User.findByPk(req.params.id);
      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }

      const { newPassword } = req.body;
      user.password_hash = newPassword;
      await user.save();

      res.json({ message: 'Password reset successfully' });

    } catch (error) {
      console.error('Error resetting password:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }
);

// Delete user (superadmin only)
router.delete('/users/:id',
  authenticateToken,
  requireRole(['superadmin']),
  async (req, res) => {
    try {
      const user = await User.findByPk(req.params.id);
      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }

      // Prevent deleting yourself
      if (user.id === req.user.id) {
        return res.status(400).json({ error: 'Cannot delete your own account' });
      }

      await user.destroy();
      res.json({ message: 'User deleted successfully' });

    } catch (error) {
      console.error('Error deleting user:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }
);

// Get system statistics (admin/superadmin only)
router.get('/stats',
  authenticateToken,
  requireRole(['admin', 'superadmin']),
  async (req, res) => {
    try {
      const totalUsers = await User.count();
      const activeUsers = await User.count({ where: { is_active: true } });
      const totalContacts = await Contact.count();
      const totalMessages = await Message.count();

      const recentMessages = await Message.count({
        where: {
          created_at: {
            [require('sequelize').Op.gte]: new Date(Date.now() - 24 * 60 * 60 * 1000) // Last 24 hours
          }
        }
      });

      const userGrowth = await User.count({
        where: {
          created_at: {
            [require('sequelize').Op.gte]: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) // Last 7 days
          }
        }
      });

      res.json({
        stats: {
          users: {
            total: totalUsers,
            active: activeUsers,
            recent: userGrowth
          },
          contacts: {
            total: totalContacts
          },
          messages: {
            total: totalMessages,
            recent: recentMessages
          }
        }
      });

    } catch (error) {
      console.error('Error fetching admin stats:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }
);

// Generate new webhook URL for user (admin/superadmin only)
router.post('/users/:id/generate-webhook',
  authenticateToken,
  requireRole(['admin', 'superadmin']),
  async (req, res) => {
    try {
      const user = await User.findByPk(req.params.id);
      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }

      // Generate new webhook secret
      const webhookSecret = generateWebhookSecret();
      const webhookUrl = generateWebhookUrl(user.id, webhookSecret);

      // Update user with new webhook secret
      await user.update({ webhook_secret: webhookSecret });

      res.json({
        message: 'Webhook URL generated successfully',
        data: {
          webhook_url: webhookUrl,
          webhook_secret: webhookSecret,
          user_id: user.id
        }
      });

    } catch (error) {
      console.error('Error generating webhook URL:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }
);

// Get user's webhook configuration (admin/superadmin only)
router.get('/users/:id/webhook-config',
  authenticateToken,
  requireRole(['admin', 'superadmin']),
  async (req, res) => {
    try {
      const user = await User.findByPk(req.params.id, {
        attributes: ['id', 'username', 'webhook_secret', 'kirimchat_bearer_token']
      });

      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }

      const webhookUrl = user.webhook_secret 
        ? generateWebhookUrl(user.id, user.webhook_secret)
        : null;

      res.json({
        user: {
          id: user.id,
          username: user.username
        },
        webhook_config: {
          webhook_url: webhookUrl,
          webhook_secret: user.webhook_secret,
          has_bearer_token: !!user.kirimchat_bearer_token,
          bearer_token_preview: user.kirimchat_bearer_token 
            ? user.kirimchat_bearer_token.substring(0, 8) + '...'
            : null
        }
      });

    } catch (error) {
      console.error('Error fetching webhook config:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }
);

module.exports = router;