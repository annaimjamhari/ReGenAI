const express = require('express');
const { body, query, validationResult } = require('express-validator');
const { Message, Contact } = require('../models');
const { authenticateToken } = require('../middleware/auth');
const { sendKirimChatMessage } = require('../utils/kirimchat');

const router = express.Router();

// Get all messages for authenticated user
router.get('/',
  authenticateToken,
  [
    query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
    query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100'),
    query('contact_id').optional().isUUID().withMessage('Contact ID must be a valid UUID'),
    query('direction').optional().isIn(['inbound', 'outbound']).withMessage('Direction must be inbound or outbound')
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

      const { page = 1, limit = 50, contact_id, direction } = req.query;
      const offset = (page - 1) * limit;

      const where = { user_id: req.user.id };
      if (contact_id) where.contact_id = contact_id;
      if (direction) where.direction = direction;

      const messages = await Message.findAndCountAll({
        where,
        include: [{
          model: Contact,
          as: 'contact',
          attributes: ['id', 'phone_number', 'name', 'customer_id']
        }],
        order: [['timestamp', 'DESC']],
        limit: parseInt(limit),
        offset: parseInt(offset)
      });

      res.json({
        messages: messages.rows,
        pagination: {
          total: messages.count,
          page: parseInt(page),
          pages: Math.ceil(messages.count / limit)
        }
      });

    } catch (error) {
      console.error('Error fetching messages:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }
);

// Get messages by contact
router.get('/contact/:contactId',
  authenticateToken,
  [
    query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
    query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100')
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

      const { page = 1, limit = 50 } = req.query;
      const { contactId } = req.params;
      const offset = (page - 1) * limit;

      // Verify contact belongs to user
      const contact = await Contact.findOne({
        where: {
          id: contactId,
          user_id: req.user.id
        }
      });

      if (!contact) {
        return res.status(404).json({ error: 'Contact not found' });
      }

      const messages = await Message.findAndCountAll({
        where: {
          contact_id: contactId,
          user_id: req.user.id
        },
        order: [['timestamp', 'ASC']], // Show messages in chronological order
        limit: parseInt(limit),
        offset: parseInt(offset)
      });

      res.json({
        messages: messages.rows,
        contact: contact.toJSON(),
        pagination: {
          total: messages.count,
          page: parseInt(page),
          pages: Math.ceil(messages.count / limit)
        }
      });

    } catch (error) {
      console.error('Error fetching contact messages:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }
);

// Send a new message
router.post('/send',
  authenticateToken,
  [
    body('contact_id').isUUID().withMessage('Contact ID must be a valid UUID'),
    body('content').isString().isLength({ min: 1, max: 2000 }).withMessage('Message content is required and must be less than 2000 characters')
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

      const { contact_id, content } = req.body;

      // Verify contact belongs to user
      const contact = await Contact.findOne({
        where: {
          id: contact_id,
          user_id: req.user.id
        }
      });

      if (!contact) {
        return res.status(404).json({ error: 'Contact not found' });
      }

      // Send message via KirimChat API
      const kirimchatResponse = await sendKirimChatMessage(contact.phone_number, content, req.user);

      // Create message record (this will be updated when webhook is received)
      const message = await Message.create({
        user_id: req.user.id,
        contact_id: contact.id,
        message_id: kirimchatResponse.message_id || `temp_${Date.now()}`,
        direction: 'outbound',
        message_type: 'text',
        content: content,
        channel: 'whatsapp',
        timestamp: new Date(),
        event_type: 'message.sent',
        event_id: kirimchatResponse.event_id || `temp_${Date.now()}`
      });

      // Update contact's last message timestamp
      await contact.update({ last_message_at: new Date() });

      res.json({
        message: 'Message sent successfully',
        data: {
          message: message.toJSON(),
          kirimchat_response: kirimchatResponse
        }
      });

    } catch (error) {
      console.error('Error sending message:', error);
      res.status(500).json({ 
        error: 'Failed to send message',
        message: process.env.NODE_ENV === 'development' ? error.message : 'Please try again later'
      });
    }
  }
);

// Get message statistics
router.get('/stats',
  authenticateToken,
  async (req, res) => {
    try {
      const stats = await Message.findAll({
        where: { user_id: req.user.id },
        attributes: [
          'direction',
          [require('sequelize').fn('COUNT', require('sequelize').col('id')), 'count']
        ],
        group: ['direction']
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

      res.json({
        stats: {
          total: totalMessages,
          recent: recentMessages,
          byDirection: stats.reduce((acc, stat) => {
            acc[stat.direction] = parseInt(stat.dataValues.count);
            return acc;
          }, {})
        }
      });

    } catch (error) {
      console.error('Error fetching message stats:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }
);

module.exports = router;