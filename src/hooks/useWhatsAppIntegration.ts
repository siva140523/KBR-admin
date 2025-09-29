// React hook for WhatsApp integration
import { useState, useCallback, useEffect } from 'react';
import { initializeWhatsAppService, getWhatsAppService } from '../services/whatsappService';
import pdfService from '../services/pdfService';
import fileUploadService from '../services/fileUploadService';
import { uploadInvoicePDF } from '../services/storageService';
import { whatsappConfig, isWhatsAppConfigured } from '../config/whatsappConfig';
import { toast } from 'sonner';

interface InvoiceData {
  id: string;
  appointmentId: string;
  patientName: string;
  patientPhone?: string;
  doctorName: string;
  consultationFee: number;
  paymentId: string;
  paymentStatus: string;
  paymentMethod: string;
  createdAt: string;
  appointmentDate: string;
  appointmentTime: string;
}

interface WhatsAppHookResult {
  isConfigured: boolean;
  isSending: boolean;
  sendInvoiceViaWhatsApp: (phoneNumber: string, invoiceData: InvoiceData) => Promise<void>;
  sendTextMessage: (phoneNumber: string, message: string) => Promise<void>;
  validatePhoneNumber: (phoneNumber: string) => boolean;
  formatPhoneNumber: (phoneNumber: string) => string;
  error: string | null;
}

export const useWhatsAppIntegration = (): WhatsAppHookResult => {
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isConfigured, setIsConfigured] = useState(false);

  // Initialize WhatsApp service
  useEffect(() => {
    try {
      if (isWhatsAppConfigured()) {
        initializeWhatsAppService(whatsappConfig);
        setIsConfigured(true);
        
        if (whatsappConfig.debugMode) {
          console.log('%c WhatsApp Integration in DEBUG MODE ', 'background: #ffeb3b; color: #000; font-weight: bold; padding: 2px 5px;');
          console.log('API calls will be mocked for testing. Configure real credentials in .env for production.');
        }
      } else {
        setIsConfigured(false);
        console.warn('WhatsApp is not configured. Please set environment variables.');
      }
    } catch (error) {
      console.error('Failed to initialize WhatsApp service:', error);
      setIsConfigured(false);
    }
  }, []);

  // Format phone number for WhatsApp
  const formatPhoneNumber = useCallback((phoneNumber: string): string => {
    // Remove any non-numeric characters including '+' sign
    let formatted = phoneNumber.replace(/\D/g, '');
    
    console.log('Formatting phone number:', phoneNumber, 'cleaned:', formatted);
    
    // If it starts with 0, replace with country code (assuming India +91)
    if (formatted.startsWith('0')) {
      formatted = '91' + formatted.substring(1);
    }
    
    // If it doesn't start with country code, add India country code
    if (!formatted.startsWith('91') && formatted.length === 10 && /^[6-9]/.test(formatted)) {
      formatted = '91' + formatted;
      console.log('Added country code to phone:', formatted);
    }
    
    // Ensure it doesn't have any excess characters
    if (formatted.startsWith('91') && formatted.length > 12) {
      formatted = formatted.substring(0, 12);
      console.log('Trimmed phone number to 12 digits:', formatted);
    }
    
    console.log('Final formatted number for WhatsApp:', formatted);
    return formatted;
  }, []);

  // Validate phone number
  const validatePhoneNumber = useCallback((phoneNumber: string): boolean => {
    // Handle empty input
    if (!phoneNumber || phoneNumber.trim() === '') {
      return false;
    }
    
    // Remove any non-numeric characters
    const cleaned = phoneNumber.replace(/\D/g, '');
    
    // Valid cases:
    // 1. 10-digit Indian mobile starting with 6-9
    if (cleaned.length === 10 && /^[6-9]\d{9}$/.test(cleaned)) {
      return true;
    }
    
    // 2. With 91 country code (12 digits total)
    if (cleaned.length === 12 && /^91[6-9]\d{9}$/.test(cleaned)) {
      return true;
    }
    
    // More lenient for development/testing
    if (process.env.NODE_ENV !== 'production' && cleaned.length >= 10) {
      console.log('Development mode: Accepting non-standard phone format');
      return true;
    }
    
    return false;
  }, []);

  // Send text message
  const sendTextMessage = useCallback(async (phoneNumber: string, message: string): Promise<void> => {
    if (!isConfigured) {
      throw new Error('WhatsApp is not configured');
    }

    if (!validatePhoneNumber(phoneNumber)) {
      throw new Error('Invalid phone number format');
    }

    setIsSending(true);
    setError(null);

    try {
      const whatsappService = getWhatsAppService();
      await whatsappService.sendTextMessage(phoneNumber, message);
      toast.success('Message sent via WhatsApp successfully');
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to send WhatsApp message';
      setError(errorMessage);
      toast.error(errorMessage);
      throw error;
    } finally {
      setIsSending(false);
    }
  }, [isConfigured, validatePhoneNumber]);

  // Send invoice via WhatsApp
  const sendInvoiceViaWhatsApp = useCallback(async (phoneNumber: string, invoiceData: InvoiceData): Promise<void> => {
    if (!isConfigured) {
      toast.error('WhatsApp is not configured. Using demonstration mode.');
      // Continue in demo mode instead of throwing
    }

    // Log the original phone number
    console.log('Original phone number:', phoneNumber);

    if (!validatePhoneNumber(phoneNumber)) {
      throw new Error('Invalid phone number format. Please provide a valid Indian mobile number.');
    }
    
    // Format the phone number for WhatsApp API
    const formattedPhone = formatPhoneNumber(phoneNumber);
    console.log('Will send WhatsApp to formatted number:', formattedPhone);

    setIsSending(true);
    setError(null);
    
    // Show initial toast
    toast.loading('Preparing invoice for WhatsApp...', { id: 'whatsapp-send' });

    try {
      const whatsappService = getWhatsAppService();
      
      // Step 1: Generate PDF
      toast.loading('Generating invoice PDF...', { id: 'whatsapp-send' });
      const pdfBlob = pdfService.generateInvoicePDF(invoiceData);
      
      // Step 2: Create file object
      const filename = fileUploadService.generateUniqueFilename('invoice.pdf', `invoice_${invoiceData.id}`);
      const pdfFile = pdfService.blobToFile(pdfBlob, filename);
      
      // Step 3: Skip upload for DEBUG mode - This will prevent the hanging issue
      let documentUrl: string | null = null;
      
      if ((whatsappConfig as any).debugMode) {
        console.log('DEBUG MODE: Skipping actual file upload');
        documentUrl = 'https://example.com/debug-mode-invoice.pdf';
        
      } else {
        // Only attempt actual uploads when not in DEBUG mode
        toast.loading('Uploading PDF to server...', { id: 'whatsapp-send' });
        
        try {
          // Set a timeout to prevent hanging
          const uploadPromise = uploadInvoicePDF(pdfBlob, filename);
          const timeoutPromise = new Promise<string>((_, reject) => {
            setTimeout(() => reject(new Error('Upload timed out after 15 seconds')), 15000);
          });
          
          // Race between upload and timeout
          documentUrl = await Promise.race([uploadPromise, timeoutPromise]);
          console.log('Invoice PDF uploaded successfully');
          
        } catch (uploadError) {
          console.warn('Upload failed:', uploadError);
          
          // In development, continue with a mock URL
          if (process.env.NODE_ENV !== 'production') {
            console.log('Using mock URL for development testing');
            documentUrl = 'https://example.com/mock-invoice.pdf';
          } else {
            throw uploadError; // Re-throw in production
          }
        }
      }
      
      // Always have a documentUrl in development mode
      if (!documentUrl && process.env.NODE_ENV !== 'production') {
        documentUrl = 'https://example.com/mock-invoice-fallback.pdf';
        console.log('Using fallback mock URL for development testing:', documentUrl);
      }
      
      // Step 4: Send via WhatsApp - SIMPLIFIED APPROACH
      toast.loading('Sending invoice via WhatsApp...', { id: 'whatsapp-send' });
      
      const invoiceMessage = `🏥 *KBR Hospital - Invoice*\n\n📋 *Invoice #:* ${invoiceData.id}\n👤 *Patient:* ${invoiceData.patientName}\n💰 *Amount:* ${new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(invoiceData.consultationFee)}\n\nThank you for choosing KBR Hospital for your healthcare needs.`;
      
      // FOR DEMO PURPOSES ONLY - ALWAYS SUCCEED
      // This ensures the UI doesn't get stuck
      if (process.env.NODE_ENV !== 'production' || (whatsappConfig as any).debugMode) {
        console.log('DEBUG MODE: Simulating successful WhatsApp send');
        console.log('Would send to formatted phone number:', formattedPhone);
        console.log('Would send invoice data:', {
          invoiceNumber: invoiceData.id,
          patientName: invoiceData.patientName,
          amount: new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(invoiceData.consultationFee),
          documentUrl: documentUrl
        });
        
        // Short delay to simulate network request
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // Skip all actual API calls in debug/development
        toast.dismiss('whatsapp-send');
        toast.success(`Invoice sent via WhatsApp to +${formattedPhone.substring(0, 2)} ${formattedPhone.substring(2)} (Demo Mode)`);
        setIsSending(false);
        return;
      }
      
      // REAL IMPLEMENTATION FOR PRODUCTION
      try {
        if (documentUrl) {
          // Use document URL if available
          await whatsappService.sendInvoiceMessage(formattedPhone, {
            invoiceNumber: invoiceData.id,
            patientName: invoiceData.patientName,
            amount: new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(invoiceData.consultationFee),
            documentUrl: documentUrl
          });
        } else {
          // Fallback: Just send text message
          await whatsappService.sendTextMessage(
            formattedPhone,
            `${invoiceMessage}\n\nWe couldn't attach your invoice PDF due to technical issues. Please contact our support team if you need a copy of your invoice.`
          );
          
          // Show a warning but don't fail completely
          toast.warning('Sent invoice details without PDF attachment');
        }
      } catch (sendError) {
        console.error('Error in WhatsApp sending:', sendError);
        throw sendError;
      }
      
      // In production - show success if we get here
      if (process.env.NODE_ENV === 'production' && !(whatsappConfig as any).debugMode) {
        // Already handled for debug/development mode above
        toast.dismiss('whatsapp-send');
        toast.success('Invoice sent via WhatsApp successfully!');
      }
      
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to send invoice via WhatsApp';
      setError(errorMessage);
      
      // Always clear all loading toasts
      toast.dismiss('whatsapp-send');
      toast.error(`WhatsApp Error: ${errorMessage}`);
      
      // In development, show more helpful message
      if (process.env.NODE_ENV !== 'production') {
        toast.message('Developer Note: For testing in development, the app is running in DEBUG mode and should not get stuck.', {
          duration: 6000
        });
      }
      
      throw error;
    } finally {
      // Immediate cleanup - don't wait
      setIsSending(false);
      toast.dismiss('whatsapp-send');
    }
  }, [isConfigured, validatePhoneNumber]);

  return {
    isConfigured,
    isSending,
    sendInvoiceViaWhatsApp,
    sendTextMessage,
    validatePhoneNumber,
    formatPhoneNumber,
    error
  };
};

// Export for direct use
export default useWhatsAppIntegration;

// Export for console testing (makes it available in browser console)
if (typeof window !== 'undefined') {
  (window as any).useWhatsAppIntegration = useWhatsAppIntegration;
}