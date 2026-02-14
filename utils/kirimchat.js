const crypto = require('crypto');
const axios = require('axios');

const generateSignature = (payload, secret) => {
  return crypto
    .createHmac('sha256', secret)
    .update(JSON.stringify(payload))
    .digest('hex');
};

const verifyWebhookSignature = (signature, payload, secret) => {
  if (!signature || !secret) return false;
  
  const expectedSignature = generateSignature(payload, secret);
  return crypto.timingSafeEqual(
    Buffer.from(signature, 'hex'),
    Buffer.from(expectedSignature, 'hex')
  );
};

const generateWebhookUrl = (userId, secret) => {
  const baseUrl = process.env.WEBHOOK_BASE_URL || 'https://your-domain.com';
  return `${baseUrl}/api/webhooks/kirimchat/${userId}/${secret}`;
};

const generateWebhookSecret = () => {
  return crypto.randomBytes(32).toString('hex');
};

const sendKirimChatMessage = async (phoneNumber, message, user) => {
  try {
    if (!user.kirimchat_bearer_token) {
      throw new Error('KirimChat bearer token not configured');
    }

    const response = await axios.post(
      'https://api-prod.kirim.chat/api/v1/public/messages/send',
      {
        phone_number: phoneNumber,
        channel: 'whatsapp',
        message_type: 'text',
        content: message
      },
      {
        headers: {
          'Authorization': `Bearer ${user.kirimchat_bearer_token}`,
          'Content-Type': 'application/json'
        }
      }
    );
    
    return response.data;
  } catch (error) {
    console.error('Error sending KirimChat message:', error.response?.data || error.message);
    throw new Error('Failed to send message');
  }
};

const sendCRMWebhook = async (contact, user) => {
  if (!user.crm_webhook_url) return;
  
  try {
    const payload = {
      event_type: 'contact.created',
      data: {
        contact_id: contact.id,
        customer_id: contact.customer_id,
        phone_number: contact.phone_number,
        name: contact.name,
        created_at: contact.created_at
      }
    };
    
    await axios.post(user.crm_webhook_url, payload, {
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': 'ReGenAI/1.0.0'
      },
      timeout: 5000
    });
  } catch (error) {
    console.error('Error sending CRM webhook:', error.message);
  }
};

module.exports = {
  generateSignature,
  verifyWebhookSignature,
  generateWebhookUrl,
  generateWebhookSecret,
  sendKirimChatMessage,
  sendCRMWebhook
};