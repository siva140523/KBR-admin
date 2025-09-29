// WhatsApp Test Utility
import { initializeWhatsAppService, getWhatsAppService } from '../services/whatsappService';
import { whatsappConfig, isWhatsAppConfigured } from '../config/whatsappConfig';

/**
 * Tests WhatsApp integration - can be run from browser console
 */
export async function testWhatsAppIntegration(phoneNumber: string) {
  console.log('Testing WhatsApp integration...');
  console.log('WhatsApp configuration:', whatsappConfig);
  console.log('Is WhatsApp configured:', isWhatsAppConfigured());

  try {
    // Initialize WhatsApp service
    initializeWhatsAppService(whatsappConfig);
    const whatsappService = getWhatsAppService();
    
    // Test sending text message
    console.log(`Sending test message to ${phoneNumber}...`);
    const textResult = await whatsappService.sendTextMessage(
      phoneNumber,
      '🧪 This is a test message from KBR Hospital Admin dashboard.'
    );
    console.log('Text message result:', textResult);

    // Test sending document
    console.log(`Sending test document to ${phoneNumber}...`);
    const documentResult = await whatsappService.sendDocument(
      phoneNumber,
      'https://firebasestorage.googleapis.com/v0/b/example/o/mock-invoice.pdf',
      'Test PDF',
      'test.pdf'
    );
    console.log('Document message result:', documentResult);

    return {
      success: true,
      textResult,
      documentResult,
      message: 'WhatsApp test completed successfully'
    };
  } catch (error) {
    console.error('WhatsApp test failed:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
      message: 'WhatsApp test failed'
    };
  }
}

// Make it accessible from the browser console
if (typeof window !== 'undefined') {
  (window as any).testWhatsAppIntegration = testWhatsAppIntegration;
  console.log('WhatsApp test utility loaded. Run testWhatsAppIntegration("9123456789") in console to test.');
}