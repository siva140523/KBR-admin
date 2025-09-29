# WhatsApp Integration for Invoice Notifications

This project includes a complete WhatsApp integration for sending invoice PDFs to patients' WhatsApp numbers using the WhatsApp Business API.

## Features

- 📱 Send invoice PDFs directly to patient WhatsApp numbers
- 🎨 Generate professional PDF invoices programmatically
- 📞 Phone number validation for Indian mobile numbers
- 🔐 Secure API integration with proper error handling
- 📋 Automatic message formatting with invoice details
- ⚡ Real-time sending status with loading indicators

## Setup Instructions

### 1. WhatsApp Business API Setup

1. **Create a Facebook Business Account**
   - Go to [Facebook Business Manager](https://business.facebook.com/)
   - Create or use existing business account

2. **Set up WhatsApp Business API**
   - Go to [Facebook Developers](https://developers.facebook.com/)
   - Create a new app or use existing app
   - Add WhatsApp product to your app
   - Complete business verification

3. **Get Required Credentials**
   - **Access Token**: From WhatsApp > API Setup
   - **Phone Number ID**: From WhatsApp > API Setup > Phone numbers
   - **Webhook Verify Token**: Set your own secure token

### 2. Environment Configuration

Create a `.env` file in your project root with the following variables:

```env
# WhatsApp Business API Configuration
VITE_WHATSAPP_ACCESS_TOKEN=your_actual_access_token_here
VITE_WHATSAPP_PHONE_NUMBER_ID=your_actual_phone_number_id_here
VITE_WHATSAPP_WEBHOOK_VERIFY_TOKEN=your_webhook_verify_token
VITE_WHATSAPP_BUSINESS_PHONE=+919988776655
VITE_WHATSAPP_API_VERSION=v17.0
VITE_FILE_UPLOAD_SERVICE_URL=https://your-file-service.com/api/upload
```

### 3. Install Dependencies

```bash
npm install jspdf html2canvas axios @types/qrcode
```

## Usage

### Basic Integration

```tsx
import { useWhatsAppIntegration } from '../hooks/useWhatsAppIntegration';

function YourComponent() {
  const { sendInvoiceViaWhatsApp, isSending, isConfigured } = useWhatsAppIntegration();

  const handleSendWhatsApp = async () => {
    const invoiceData = {
      id: 'INV-001',
      appointmentId: 'APT-001',
      patientName: 'John Doe',
      patientPhone: '9876543210',
      doctorName: 'Dr. Smith',
      consultationFee: 500,
      paymentId: 'PAY-001',
      paymentStatus: 'Paid',
      paymentMethod: 'UPI',
      createdAt: new Date().toISOString(),
      appointmentDate: new Date().toISOString(),
      appointmentTime: '10:00 AM'
    };

    await sendInvoiceViaWhatsApp('9876543210', invoiceData);
  };

  return (
    <button onClick={handleSendWhatsApp} disabled={isSending}>
      {isSending ? 'Sending...' : 'Send via WhatsApp'}
    </button>
  );
}
```

### Using the WhatsApp Phone Input Component

```tsx
import { WhatsAppPhoneInput } from '../components/WhatsAppPhoneInput';

function InvoiceComponent({ invoice }) {
  const { sendInvoiceViaWhatsApp, isSending, isConfigured } = useWhatsAppIntegration();

  const handleWhatsAppSend = async (phoneNumber: string) => {
    await sendInvoiceViaWhatsApp(phoneNumber, invoice);
  };

  return (
    <WhatsAppPhoneInput
      onSend={handleWhatsAppSend}
      isSending={isSending}
      isConfigured={isConfigured}
      defaultPhone={invoice.patientPhone}
      title="Send Invoice via WhatsApp"
      description="Enter patient's WhatsApp number"
    />
  );
}
```

## File Structure

```
src/
├── services/
│   ├── whatsappService.ts      # WhatsApp API integration
│   ├── pdfService.ts           # PDF generation utilities
│   └── fileUploadService.ts    # File hosting utilities
├── hooks/
│   └── useWhatsAppIntegration.ts # React hook for WhatsApp
├── components/
│   ├── WhatsAppPhoneInput.tsx   # Phone input component
│   └── InvoiceScreen.tsx        # Updated with WhatsApp
├── config/
│   └── whatsappConfig.ts        # Configuration management
└── .env                         # Environment variables
```

## API Reference

### WhatsAppService Methods

#### `sendTextMessage(to: string, message: string)`
Sends a plain text message to a WhatsApp number.

#### `sendDocument(to: string, documentUrl: string, caption?: string, filename?: string)`
Sends a PDF document using a publicly accessible URL.

#### `uploadMedia(file: File)`
Uploads a file to WhatsApp's media API and returns media ID.

#### `sendDocumentByMediaId(to: string, mediaId: string, caption?: string, filename?: string)`
Sends a document using WhatsApp media ID.

#### `sendInvoiceMessage(to: string, invoiceData: InvoiceData)`
Sends a formatted invoice message with PDF attachment.

### PDFService Methods

#### `generateInvoicePDF(invoiceData: InvoiceData): Blob`
Generates a professional PDF invoice programmatically.

#### `generatePDFFromElement(element: HTMLElement, filename?: string): Promise<Blob>`
Converts an HTML element to PDF using html2canvas.

#### `downloadPDF(pdfBlob: Blob, filename?: string): void`
Downloads a PDF blob as a file.

## Phone Number Format

The system accepts Indian mobile numbers in the following formats:
- `9876543210` (10-digit format)
- `+919876543210` (international format)
- `919876543210` (country code without +)

Numbers are automatically formatted to WhatsApp's required format: `919876543210`

## Error Handling

The integration includes comprehensive error handling:

- ✅ Invalid phone number validation
- ✅ WhatsApp API errors with user-friendly messages
- ✅ PDF generation failures
- ✅ File upload errors with fallback to WhatsApp media API
- ✅ Network connectivity issues
- ✅ Configuration validation

## Security Considerations

1. **Environment Variables**: Never commit actual API tokens to version control
2. **Phone Validation**: All phone numbers are validated before sending
3. **Rate Limiting**: Be aware of WhatsApp API rate limits
4. **File Security**: PDFs are generated client-side and temporarily uploaded
5. **Token Management**: Rotate access tokens regularly

## Testing

### Test Phone Numbers
WhatsApp provides test phone numbers for development:
- Use your own verified WhatsApp number during development
- Test with different Indian mobile number formats

### Development Mode
```env
VITE_WHATSAPP_ACCESS_TOKEN=test_token
VITE_WHATSAPP_PHONE_NUMBER_ID=test_phone_id
```

## Production Deployment

1. **Verify Business Account**: Complete Facebook Business verification
2. **Get Production Tokens**: Replace test tokens with production credentials
3. **Set up Webhooks**: Configure webhooks for delivery receipts
4. **Monitor Usage**: Set up monitoring for API usage and costs
5. **File Hosting**: Implement proper file hosting service for PDFs

## Troubleshooting

### Common Issues

1. **"WhatsApp is not configured"**
   - Check environment variables are set correctly
   - Verify `.env` file is in project root
   - Restart development server after adding environment variables

2. **"Invalid phone number format"**
   - Ensure phone number is 10 digits starting with 6-9
   - Remove any spaces or special characters
   - Try with country code (+91 or 91 prefix)

3. **"Failed to send document"**
   - Check if file upload service is configured
   - Verify PDF generation is working
   - Try fallback to WhatsApp media upload

4. **"Access token invalid"**
   - Verify token in Facebook Developers console
   - Check token hasn't expired
   - Ensure app has WhatsApp permissions

### Debug Mode

Enable debug logging by setting:
```env
VITE_DEBUG_WHATSAPP=true
```

## Cost Considerations

- WhatsApp Business API charges per message sent
- Document messages may have higher costs than text messages
- Monitor usage through Facebook Business Manager
- Set up billing alerts for cost control

## Support

For WhatsApp Business API support:
- [WhatsApp Business API Documentation](https://developers.facebook.com/docs/whatsapp)
- [Facebook Business Support](https://business.facebook.com/help/)

For implementation support:
- Check console logs for detailed error messages
- Verify all environment variables are set
- Test with a simple text message first before sending documents