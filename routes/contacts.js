const express = require('express');
const { body, query, validationResult } = require('express-validator');
const { Contact, Message } = require('../models');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Get all contacts for authenticated user
router.get('/',
  authenticateToken,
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

      const where = { user_id: req.user.id };
      
      // Add search functionality
      if (search) {
        where[require('sequelize').Op.or] = [
          { phone_number: { [require('sequelize').Op.iLike]: `%${search}%` } },
          { name: { [require('sequelize').Op.iLike]: `%${search}%` } },
          { customer_id: { [require('sequelize').Op.iLike]: `%${search}%` } }
        ];
      }

      const contacts = await Contact.findAndCountAll({
        where,
        include: [{
          model: Message,
          as: 'messages',
          attributes: ['id', 'direction', 'content', 'timestamp'],
          limit: 1,
          order: [['timestamp', 'DESC']]
        }],
        order: [['last_message_at', 'DESC'], ['created_at', 'DESC']],
        limit: parseInt(limit),
        offset: parseInt(offset)
      });

      res.json({
        contacts: contacts.rows,
        pagination: {
          total: contacts.count,
          page: parseInt(page),
          pages: Math.ceil(contacts.count / limit)
        }
      });

    } catch (error) {
      console.error('Error fetching contacts:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }
);

// Get single contact
router.get('/:id',
  authenticateToken,
  async (req, res) => {
    try {
      const contact = await Contact.findOne({
        where: {
          id: req.params.id,
          user_id: req.user.id
        },
        include: [{
          model: Message,
          as: 'messages',
          order: [['timestamp', 'DESC']],
          limit: 10
        }]
      });

      if (!contact) {
        return res.status(404).json({ error: 'Contact not found' });
      }

      res.json({ contact });

    } catch (error) {
      console.error('Error fetching contact:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }
);

// Update contact
router.put('/:id',
  authenticateToken,
  [
    body('name').optional().isString().isLength({ min: 1, max: 100 }).withMessage('Name must be 1-100 characters'),
    body('notes').optional().isString().isLength({ max: 1000 }).withMessage('Notes must be less than 1000 characters')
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

      const contact = await Contact.findOne({
        where: {
          id: req.params.id,
          user_id: req.user.id
        }
      });

      if (!contact) {
        return res.status(404).json({ error: 'Contact not found' });
      }

      const { name, notes } = req.body;

      if (name !== undefined) contact.name = name;
      if (notes !== undefined) contact.notes = notes;

      await contact.save();

      res.json({
        message: 'Contact updated successfully',
        contact: contact.toJSON()
      });

    } catch (error) {
      console.error('Error updating contact:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }
);

// Delete contact
router.delete('/:id',
  authenticateToken,
  async (req, res) => {
    try {
      const contact = await Contact.findOne({
        where: {
          id: req.params.id,
          user_id: req.user.id
        }
      });

      if (!contact) {
        return res.status(404).json({ error: 'Contact not found' });
      }

      await contact.destroy();

      res.json({ message: 'Contact deleted successfully' });

    } catch (error) {
      console.error('Error deleting contact:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }
);

// Get contact statistics
router.get('/stats/summary',
  authenticateToken,
  async (req, res) => {
    try {
      const totalContacts = await Contact.count({
        where: { user_id: req.user.id }
      });

      const recentContacts = await Contact.count({
        where: {
          user_id: req.user.id,
          created_at: {
            [require('sequelize').Op.gte]: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) // Last 7 days
          }
        }
      });

      const activeContacts = await Contact.count({
        where: {
          user_id: req.user.id,
          last_message_at: {
            [require('sequelize').Op.gte]: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) // Last 30 days
          }
        }
      });

      res.json({
        stats: {
          total: totalContacts,
          recent: recentContacts,
          active: activeContacts
        }
      });

    } catch (error) {
      console.error('Error fetching contact stats:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }
);

module.exports = router;