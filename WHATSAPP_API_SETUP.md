# WhatsApp Business API Integration Setup

This guide explains how to set up and configure the WhatsApp Business API integration for sending invoice PDFs to customers.

## Prerequisites

1. A WhatsApp Business API account (through Meta or an official WhatsApp Business Solution Provider)
2. Valid API credentials (API Key/Token)
3. An approved WhatsApp Business account
4. Approved message templates (for non-user-initiated conversations)

## Configuration Steps

### 1. Environment Variables

Add the following variables to your `.env` file:

```
VITE_WHATSAPP_API_URL=https://your-whatsapp-api-endpoint.com/v1
VITE_WHATSAPP_API_KEY=your_api_key_here
VITE_WHATSAPP_PHONE_NUMBER_ID=your_whatsapp_phone_number_id
VITE_WHATSAPP_BUSINESS_ACCOUNT_ID=your_business_account_id
```

### 2. API Endpoints

The WhatsApp integration uses these primary endpoints:

- **Send Message**: `POST /messages`
- **Send Document**: `POST /messages` (with document type)

### 3. Message Templates

For sending non-user-initiated messages, you'll need to create and get approval for message templates through the WhatsApp Business Platform.

Example template for invoice notifications:
```
Your invoice {{1}} for {{2}} is ready. 
Total amount: {{3}}
```

## Testing the Integration

1. Use a real phone number that has WhatsApp installed
2. For development testing, use your own WhatsApp number
3. Use the test credentials provided by your WhatsApp Business Solution Provider

## Troubleshooting

### Common Issues

1. **"Unable to send message"**: Verify your API credentials and endpoint URLs
2. **"Message template not found"**: Ensure your template is approved and the name matches exactly
3. **"PDF upload failed"**: Check your Firebase Storage permissions and configuration
4. **"Rate limit exceeded"**: WhatsApp API has rate limits that vary by provider

### Debug Mode

Enable debugging by setting:

```
VITE_WHATSAPP_DEBUG=true
```

This will provide more detailed logs in the console.

## Best Practices

1. Always validate phone numbers with the international format (+[country code][number])
2. Implement proper error handling and retries for API calls
3. Provide clear feedback to users when messages are sent successfully or fail
4. Consider implementing a queue system for high-volume messaging
5. Respect WhatsApp's messaging policies to avoid account restrictions

## Resources

- [WhatsApp Business API Documentation](https://developers.facebook.com/docs/whatsapp/api/messages/)
- [Meta for Developers - WhatsApp](https://developers.facebook.com/docs/whatsapp/)
- [WhatsApp Business Policy](https://www.whatsapp.com/legal/business-policy/)

## Support

For issues with the WhatsApp integration in this application, contact the development team at [your-support-email].