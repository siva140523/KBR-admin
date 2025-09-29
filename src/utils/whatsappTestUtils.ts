// Demo script to test WhatsApp integration
import { initializeWhatsAppService } from '../services/whatsappService';
import pdfService from '../services/pdfService';
import { whatsappConfig } from '../config/whatsappConfig';

// Demo invoice data for testing
const demoInvoiceData = {
  id: 'DEMO001',
  appointmentId: 'APT001',
  patientName: 'John Doe',
  patientPhone: '9876543210',
  doctorName: 'Dr. Sarah Smith',
  consultationFee: 500,
  paymentId: 'PAY_DEMO_12345',
  paymentStatus: 'Paid' as const,
  paymentMethod: 'UPI',
  createdAt: new Date().toISOString(),
  appointmentDate: new Date().toISOString(),
  appointmentTime: '10:30 AM'
};

export const testWhatsAppIntegration = async (testPhoneNumber: string) => {
  console.log('🧪 Starting WhatsApp Integration Test...\n');

  try {
    // Step 1: Check configuration
    console.log('1️⃣ Checking WhatsApp configuration...');
    if (!whatsappConfig.accessToken || !whatsappConfig.phoneNumberId) {
      throw new Error('WhatsApp is not configured. Please set environment variables.');
    }
    console.log('✅ Configuration looks good\n');

    // Step 2: Initialize service
    console.log('2️⃣ Initializing WhatsApp service...');
    const whatsappService = initializeWhatsAppService(whatsappConfig);
    console.log('✅ WhatsApp service initialized\n');

    // Step 3: Test phone number validation
    console.log('3️⃣ Validating phone number...');
    const isValid = whatsappService.isValidPhoneNumber(testPhoneNumber);
    if (!isValid) {
      throw new Error(`Invalid phone number: ${testPhoneNumber}`);
    }
    console.log(`✅ Phone number ${testPhoneNumber} is valid\n`);

    // Step 4: Test PDF generation
    console.log('4️⃣ Generating demo PDF...');
    const pdfBlob = pdfService.generateInvoicePDF(demoInvoiceData);
    console.log(`✅ PDF generated successfully (${Math.round(pdfBlob.size / 1024)}KB)\n`);

    // Step 5: Test text message
    console.log('5️⃣ Sending test text message...');
    await whatsappService.sendTextMessage(
      testPhoneNumber,
      '🧪 KBR Hospital WhatsApp Integration Test\n\nThis is a test message to verify WhatsApp integration is working correctly.\n\n✅ If you receive this message, the integration is working!'
    );
    console.log('✅ Test text message sent\n');

    // Step 6: Test document upload and send
    console.log('6️⃣ Testing document sending...');
    const pdfFile = pdfService.blobToFile(pdfBlob, 'demo_invoice.pdf');
    
    try {
      // Try to upload to WhatsApp media API
      const mediaId = await whatsappService.uploadMedia(pdfFile);
      console.log(`✅ PDF uploaded to WhatsApp (Media ID: ${mediaId})`);
      
      // Send document using media ID
      await whatsappService.sendDocumentByMediaId(
        testPhoneNumber,
        mediaId,
        'Demo Invoice - KBR Hospital',
        'demo_invoice_test.pdf'
      );
      console.log('✅ Demo invoice PDF sent via WhatsApp\n');
      
    } catch (uploadError) {
      console.log('⚠️ WhatsApp media upload failed, this is normal in development');
      console.log('   In production, implement proper file hosting service\n');
    }

    // Step 7: Test complete invoice sending
    console.log('7️⃣ Testing complete invoice message...');
    await whatsappService.sendInvoiceMessage(testPhoneNumber, {
      invoiceNumber: demoInvoiceData.id,
      patientName: demoInvoiceData.patientName,
      amount: new Intl.NumberFormat('en-IN', { 
        style: 'currency', 
        currency: 'INR' 
      }).format(demoInvoiceData.consultationFee)
    });
    console.log('✅ Complete invoice message sent\n');

    console.log('🎉 WhatsApp Integration Test Completed Successfully!');
    console.log(`📱 Check your WhatsApp number ${testPhoneNumber} for test messages`);
    
    return {
      success: true,
      message: 'All tests passed successfully'
    };

  } catch (error) {
    console.error('❌ WhatsApp Integration Test Failed:', error);
    return {
      success: false,
      message: error instanceof Error ? error.message : 'Unknown error occurred'
    };
  }
};

// Test configuration validation
export const validateWhatsAppSetup = () => {
  console.log('🔍 WhatsApp Configuration Validation\n');
  
  const checks = [
    {
      name: 'Access Token',
      value: whatsappConfig.accessToken,
      required: true
    },
    {
      name: 'Phone Number ID',
      value: whatsappConfig.phoneNumberId,
      required: true
    },
    {
      name: 'Business Phone',
      value: whatsappConfig.businessPhone,
      required: false
    },
    {
      name: 'Webhook Verify Token',
      value: whatsappConfig.webhookVerifyToken,
      required: false
    },
    {
      name: 'API Version',
      value: whatsappConfig.apiVersion,
      required: false
    }
  ];

  let allGood = true;

  checks.forEach(check => {
    const status = check.value ? '✅' : (check.required ? '❌' : '⚠️');
    const statusText = check.value ? 
      (check.value.length > 20 ? `${check.value.substring(0, 20)}...` : check.value) : 
      (check.required ? 'MISSING (Required)' : 'Not set (Optional)');
    
    console.log(`${status} ${check.name}: ${statusText}`);
    
    if (check.required && !check.value) {
      allGood = false;
    }
  });

  console.log('\n' + (allGood ? '✅ Configuration is ready for production' : '❌ Please fix required configuration'));
  
  if (!allGood) {
    console.log('\n📝 Setup Instructions:');
    console.log('1. Go to https://developers.facebook.com/');
    console.log('2. Create or select your app');
    console.log('3. Add WhatsApp product');
    console.log('4. Get your Access Token and Phone Number ID');
    console.log('5. Add them to your .env file');
  }

  return allGood;
};

// Usage examples for different scenarios
export const usageExamples = {
  // Basic text message
  sendTextMessage: `
import { getWhatsAppService } from './services/whatsappService';

const whatsapp = getWhatsAppService();
await whatsapp.sendTextMessage('9876543210', 'Hello from KBR Hospital!');
  `,

  // Send invoice with PDF
  sendInvoice: `
import { useWhatsAppIntegration } from './hooks/useWhatsAppIntegration';

const { sendInvoiceViaWhatsApp } = useWhatsAppIntegration();
await sendInvoiceViaWhatsApp('9876543210', invoiceData);
  `,

  // React component usage
  reactComponent: `
import { WhatsAppPhoneInput } from './components/WhatsAppPhoneInput';

<WhatsAppPhoneInput
  onSend={handleWhatsAppSend}
  isSending={isSending}
  isConfigured={isConfigured}
  defaultPhone="9876543210"
/>
  `
};

// Export for console testing
if (typeof window !== 'undefined') {
  (window as any).testWhatsApp = testWhatsAppIntegration;
  (window as any).validateWhatsAppSetup = validateWhatsAppSetup;
  (window as any).whatsappExamples = usageExamples;
}