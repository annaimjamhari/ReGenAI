# KirimChat API - Messages

**Base URL:** `https://api-prod.kirim.chat/api/v1/public`

API for sending and managing messages across WhatsApp, Instagram, and Messenger.

---

## Send Message

### Endpoint
```
POST /messages/send
```

**Full URL:** `https://api-prod.kirim.chat/api/v1/public/messages/send`

### Description
Send text messages, templates, media, or interactive messages to customers via WhatsApp, Instagram, or Messenger.

#### Important Notes
- **Customer Identification**: At least one of `phone_number`, `customer_id`, or `instagram_username` is required to identify the customer.
- **Multi-Account**: If a customer has conversations with multiple Instagram accounts or Facebook Pages, you must specify `instagram_account_id` or `facebook_page_id`. Otherwise, the API will return an AmbiguousAccount error with available accounts.

### Request Headers
```
Content-Type: application/json
```

### Request Body Parameters

#### Required Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `channel` | string (enum) | ✓ | Messaging channel<br>**Values:** `whatsapp`, `instagram`, `messenger` |
| `message_type` | string (enum) | ✓ | Message type. Available types vary by channel:<br>• **WhatsApp:** `text`, `image`, `document`, `audio`, `video`, `template`, `interactive`<br>• **Instagram:** `text`, `image`, `media_share`<br>• **Messenger:** `text`, `image`, `video`, `audio`, `file` |

#### Customer Identification (at least one required)

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `phone_number` | string | * | Customer phone number. Use this to lookup customer for any channel. |
| `customer_id` | string | * | Customer ID (CUID). Alternative to phone_number. |
| `instagram_username` | string | * | Instagram username. Alternative lookup method. |

\* At least one of these three parameters is required

#### Optional Parameters

| Parameter | Type | Description |
|-----------|------|-------------|
| `content` | string | Text message content (required for text messages) |
| `media_url` | string (uri) | Media URL for image/video/audio/file messages |
| `caption` | string | Caption for media messages |
| `instagram_account_id` | string | Instagram account ID. Required when customer has conversations with multiple Instagram accounts. |
| `facebook_page_id` | string | Facebook Page ID. Required when customer has conversations with multiple Facebook Pages. |
| `filename` | string | Filename for document messages (WhatsApp only) |
| `customer_name` | string | Name for auto-created customer (only used when sending WhatsApp template to a new phone number) |
| `auto_create_customer` | boolean | Whether to auto-create a customer if not found (default: `true`). Only applies to WhatsApp template messages sent to a phone_number that doesn't exist yet. |
| `template` | object | WhatsApp template message configuration. The `components` array allows you to pass dynamic values for header, body, and button variables.<br>• **Body variables:** Numbered placeholders like `{{1}}`, `{{2}}` in the template body<br>• **Header variables:** Media (image/video/document) or text placeholders in the template header<br>• **Button variables:** Dynamic URL suffix for URL buttons (e.g., tracking parameters) |
| `interactive` | object | WhatsApp interactive message configuration. Interactive messages are only available for WhatsApp channel and require an active 24-hour messaging window. |

### Example Requests

#### Text Message
```bash
curl --request POST \
  --url https://api-prod.kirim.chat/api/v1/public/messages/send \
  --header 'Content-Type: application/json' \
  --data '{
    "phone_number": "628123456789",
    "channel": "whatsapp",
    "message_type": "text",
    "content": "Hello from KirimChat API!"
  }'
```

```json
{
  "phone_number": "628123456789",
  "channel": "whatsapp",
  "message_type": "text",
  "content": "Hello from KirimChat API!"
}
```

### Response

#### Success Response (200)

```json
{
  "success": true,
  "data": {
    "message_id": "msg_xyz789",
    "wam_id": "wamid.HBgNNjI4MTIzNDU2Nzg5",
    "customer_id": "clxxx1234567890",
    "customer_created": false,
    "status": "accepted",
    "meta_status": "accepted",
    "channel": "whatsapp",
    "timestamp": "2026-01-07T10:30:00.000Z"
  }
}
```

#### Response Fields

| Field | Type | Description |
|-------|------|-------------|
| `success` | boolean | Indicates if the request was successful |
| `data` | object | Contains message details |
| `data.message_id` | string | Unique message identifier (CUID) |
| `data.wam_id` | string | WhatsApp message ID (WhatsApp only) |
| `data.customer_id` | string | Customer CUID |
| `data.customer_created` | boolean | Whether a new customer was created |
| `data.status` | string | Message status |
| `data.meta_status` | string | Meta API status |
| `data.channel` | string | Channel used for the message |
| `data.timestamp` | string | ISO 8601 timestamp |

#### Error Responses

| Status Code | Description |
|-------------|-------------|
| 400 | Bad Request - Invalid parameters |
| 401 | Unauthorized - Invalid or missing authentication |
| 403 | Forbidden - Insufficient permissions |
| 404 | Not Found - Customer or resource not found |
| 429 | Too Many Requests - Rate limit exceeded |
| 500 | Internal Server Error |

---

## Get Message Status

### Endpoint
```
GET /messages/{messageId}/status
```

**Full URL:** `https://api-prod.kirim.chat/api/v1/public/messages/{messageId}/status`

### Description
Get the current status of a sent message.

**Supported Channels**: WhatsApp, Instagram, and Messenger. The API automatically detects which channel the message belongs to.

### Path Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `messageId` | string | ✓ | Message ID (CUID) to check status |

### Example Request

```bash
curl --request GET \
  --url https://api-prod.kirim.chat/api/v1/public/messages/:messageId/status
```

### Response

#### Success Response (200)

```json
{
  "success": true,
  "data": {
    // Message status data
  }
}
```

#### Response Fields

| Field | Type | Description |
|-------|------|-------------|
| `success` | boolean | Indicates if the request was successful |
| `data` | object | Contains message status details |

#### Error Responses

| Status Code | Description |
|-------------|-------------|
| 404 | Not Found - Message not found |

---

## Mark Message as Read

### Endpoint
```
POST /messages/{messageId}/read
```

**Full URL:** `https://api-prod.kirim.chat/api/v1/public/messages/{messageId}/read`

### Description
Mark a message as read and send read receipt to the customer.

#### Important Notes
- **Only inbound messages can be marked as read.** Attempting to mark an outbound message as read will return a validation error.

#### Supported Channels
- **WhatsApp:** Sends read receipt via WhatsApp API (requires connected WhatsApp Business Account)
- **Instagram:** Sends mark_seen via Instagram API
- **Messenger:** Not supported via Public API

### Path Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `messageId` | string | ✓ | Message ID (CUID) to mark as read |

### Example Request

```bash
curl --request POST \
  --url https://api-prod.kirim.chat/api/v1/public/messages/:messageId/read
```

### Response

#### Success Response (200)

```json
{
  "success": true,
  "data": {
    // Read receipt confirmation data
  }
}
```

#### Response Fields

| Field | Type | Description |
|-------|------|-------------|
| `success` | boolean | Indicates if the request was successful |
| `data` | object | Contains read receipt confirmation details |

#### Error Responses

| Status Code | Description |
|-------------|-------------|
| 400 | Bad Request - Invalid request (e.g., trying to mark outbound message as read) |
| 404 | Not Found - Message not found |

---

## Message Types by Channel

### WhatsApp
- `text` - Text messages
- `image` - Image messages
- `document` - Document/file messages
- `audio` - Audio messages
- `video` - Video messages
- `template` - Template messages (for messaging outside 24-hour window)
- `interactive` - Interactive messages (buttons, lists, etc.)

### Instagram
- `text` - Text messages
- `image` - Image messages
- `media_share` - Share Instagram posts

### Messenger
- `text` - Text messages
- `image` - Image messages
- `video` - Video messages
- `audio` - Audio messages
- `file` - File attachments

---

## Additional Resources

- **Base Endpoint:** `https://api-prod.kirim.chat/api/v1/public`
- **Documentation:** https://docs.kirim.chat/api/messages
- **Related Endpoints:**
  - [Customers](/api/customers)
  - [Conversations](/api/conversations)
  - [Templates](/api/templates)
  - [Accounts](/api/accounts)
