const express = require('express');
const { body, validationResult } = require('express-validator');
const { User, Contact, Message, WebhookEvent } = require('../models');
const { verifyWebhookSignature, sendCRMWebhook } = require('../utils/kirimchat');

const router = express.Router();

// Webhook endpoint for KirimChat events (legacy format)
router.post('/kirimchat',
  [
    body('event_type').isIn(['message.received', 'message.sent']).withMessage('Invalid event type'),
    body('event_id').isString().notEmpty().withMessage('Event ID is required'),
    body('timestamp').isISO8601().withMessage('Valid timestamp is required'),
    body('data').isObject().withMessage('Data object is required'),
    body('data.message_id').isString().notEmpty().withMessage('Message ID is required'),
    body('data.customer_id').isString().notEmpty().withMessage('Customer ID is required'),
    body('data.customer_phone').isString().notEmpty().withMessage('Customer phone is required'),
    body('data.direction').isIn(['inbound', 'outbound']).withMessage('Invalid message direction'),
    body('data.message_type').optional().isString(),
    body('data.content').isString().notEmpty().withMessage('Message content is required'),
    body('data.channel').optional().isString()
  ],
  async (req, res) => {
    // Legacy webhook endpoint - find user by webhook URL
    await handleKirimChatWebhook(req, res);
  }
);

// New webhook endpoint with user ID and secret
router.post('/kirimchat/:userId/:secret',
  [
    body('event_type').isIn(['message.received', 'message.sent']).withMessage('Invalid event type'),
    body('event_id').isString().notEmpty().withMessage('Event ID is required'),
    body('timestamp').isISO8601().withMessage('Valid timestamp is required'),
    body('data').isObject().withMessage('Data object is required'),
    body('data.message_id').isString().notEmpty().withMessage('Message ID is required'),
    body('data.customer_id').isString().notEmpty().withMessage('Customer ID is required'),
    body('data.customer_phone').isString().notEmpty().withMessage('Customer phone is required'),
    body('data.direction').isIn(['inbound', 'outbound']).withMessage('Invalid message direction'),
    body('data.message_type').optional().isString(),
    body('data.content').isString().notEmpty().withMessage('Message content is required'),
    body('data.channel').optional().isString()
  ],
  async (req, res) => {
    const { userId, secret } = req.params;
    await handleKirimChatWebhook(req, res, userId, secret);
  }
);

// Main webhook handler function
const handleKirimChatWebhook = async (req, res, userId = null, secret = null) => {
    try {
      // Validate request body
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ 
          error: 'Validation failed', 
          details: errors.array() 
        });
      }

      const { event_type, event_id, timestamp, data } = req.body;
      
      // Log webhook event for debugging
      let user;
      
      if (userId && secret) {
        // New format: /api/webhooks/kirimchat/:userId/:secret
        user = await User.findOne({
          where: { 
            id: userId,
            webhook_secret: secret,
            is_active: true
          }
        });
        
        if (!user) {
          await WebhookEvent.create({
            event_type,
            payload: req.body,
            processed: false,
            error_message: 'Invalid user ID or webhook secret'
          });
          return res.status(401).json({ error: 'Invalid webhook credentials' });
        }
      } else {
        // Legacy format: find user by webhook URL
        user = await User.findOne({
          where: { 
            kirimchat_webhook_url: { [require('sequelize').Op.ne]: null },
            is_active: true
          }
        });

        if (!user) {
          await WebhookEvent.create({
            event_type,
            payload: req.body,
            processed: false,
            error_message: 'No active user found for webhook'
          });
          return res.status(404).json({ error: 'User not found' });
        }
      }

      // Log webhook event with user association
      await WebhookEvent.create({
        user_id: user.id,
        event_type,
        payload: req.body,
        processed: false
      });

      // Find or create contact
      let contact = await Contact.findOne({
        where: { 
          user_id: user.id,
          customer_id: data.customer_id 
        }
      });

      if (!contact) {
        // Create new contact
        contact = await Contact.create({
          user_id: user.id,
          customer_id: data.customer_id,
          phone_number: data.customer_phone,
          name: data.customer_name || null,
          last_message_at: new Date(timestamp)
        });

        // Send CRM webhook for new contact
        await sendCRMWebhook(contact, user);
      } else {
        // Update last message timestamp
        await contact.update({ last_message_at: new Date(timestamp) });
      }

      // Check if message already exists
      const existingMessage = await Message.findOne({
        where: { 
          user_id: user.id,
          message_id: data.message_id 
        }
      });

      if (existingMessage) {
        await WebhookEvent.update(
          { processed: true, error_message: 'Message already processed' },
          { where: { event_id } }
        );
        return res.status(200).json({ message: 'Message already processed' });
      }

      // Create message
      const message = await Message.create({
        user_id: user.id,
        contact_id: contact.id,
        message_id: data.message_id,
        direction: data.direction,
        message_type: data.message_type || 'text',
        content: data.content,
        channel: data.channel || 'whatsapp',
        timestamp: new Date(timestamp),
        event_type,
        event_id
      });

      // Update webhook event as processed
      await WebhookEvent.update(
        { processed: true, user_id: user.id },
        { where: { event_id } }
      );

      res.status(200).json({ 
        message: 'Webhook processed successfully',
        data: {
          contact_id: contact.id,
          message_id: message.id,
          direction: data.direction
        }
      });

    } catch (error) {
      console.error('Webhook processing error:', error);
      
      // Log error in webhook events
      if (req.body?.event_id) {
        await WebhookEvent.update(
          { error_message: error.message },
          { where: { event_id: req.body.event_id } }
        );
      }

      res.status(500).json({ 
        error: 'Internal server error',
        message: process.env.NODE_ENV === 'development' ? error.message : 'Webhook processing failed'
      });
    }
  }
);

// Get webhook events (for debugging)
router.get('/events',
  require('../middleware/auth').authenticateToken,
  require('../middleware/auth').requireRole(['admin', 'superadmin']),
  async (req, res) => {
    try {
      const { page = 1, limit = 50, processed } = req.query;
      const offset = (page - 1) * limit;

      const where = {};
      if (processed !== undefined) {
        where.processed = processed === 'true';
      }

      const events = await WebhookEvent.findAndCountAll({
        where,
        include: [{
          model: User,
          as: 'user',
          attributes: ['id', 'username', 'email']
        }],
        order: [['created_at', 'DESC']],
        limit: parseInt(limit),
        offset: parseInt(offset)
      });

      res.json({
        events: events.rows,
        pagination: {
          total: events.count,
          page: parseInt(page),
          pages: Math.ceil(events.count / limit)
        }
      });
    } catch (error) {
      console.error('Error fetching webhook events:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }
);

module.exports = router;