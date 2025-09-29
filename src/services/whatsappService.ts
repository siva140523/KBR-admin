// WhatsApp Service for sending messages and documents
import axios from 'axios';

interface WhatsAppConfig {
  accessToken: string;
  phoneNumberId: string;
  webhookVerifyToken?: string;
}

interface WhatsAppMessage {
  to: string;
  type: 'text' | 'document' | 'template';
  text?: {
    body: string;
  };
  document?: {
    link?: string;
    caption?: string;
    filename?: string;
  };
  template?: {
    name: string;
    language: {
      code: string;
    };
    components?: any[];
  };
}

class WhatsAppService {
  private config: WhatsAppConfig;
  private baseUrl: string;

  constructor(config: WhatsAppConfig) {
    this.config = config;
    this.baseUrl = `https://graph.facebook.com/v17.0/${config.phoneNumberId}`;
  }

  /**
   * Send a text message via WhatsApp
   */
  async sendTextMessage(to: string, message: string): Promise<any> {
    try {
      // Handle debug mode
      if ((this.config as any).debugMode) {
        console.log('DEBUG MODE: Would send WhatsApp text to:', to);
        console.log('DEBUG MODE: Message content:', message);
        // Mock successful response
        return {
          messaging_product: 'whatsapp',
          contacts: [{ input: to, wa_id: to }],
          messages: [{ id: `mock_msg_id_${Date.now()}` }]
        };
      }

      const whatsappMessage: WhatsAppMessage = {
        to: this.formatPhoneNumber(to),
        type: 'text',
        text: {
          body: message
        }
      };

      const response = await axios.post(
        `${this.baseUrl}/messages`,
        {
          messaging_product: 'whatsapp',
          recipient_type: 'individual',
          ...whatsappMessage
        },
        {
          headers: {
            'Authorization': `Bearer ${this.config.accessToken}`,
            'Content-Type': 'application/json'
          }
        }
      );

      return response.data;
    } catch (error) {
      console.error('Error sending WhatsApp text message:', error);
      throw new Error(`Failed to send WhatsApp message: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Send a document (PDF) via WhatsApp
   */
  async sendDocument(to: string, documentUrl: string, caption?: string, filename?: string): Promise<any> {
    try {
      // Handle debug mode
      if ((this.config as any).debugMode) {
        console.log('DEBUG MODE: Would send WhatsApp document to:', to);
        console.log('DEBUG MODE: Document URL:', documentUrl);
        console.log('DEBUG MODE: Caption:', caption);
        console.log('DEBUG MODE: Filename:', filename);
        // Mock successful response
        return {
          messaging_product: 'whatsapp',
          contacts: [{ input: to, wa_id: to }],
          messages: [{ id: `mock_doc_msg_id_${Date.now()}` }]
        };
      }

      const whatsappMessage: WhatsAppMessage = {
        to: this.formatPhoneNumber(to),
        type: 'document',
        document: {
          link: documentUrl,
          caption: caption || 'Invoice PDF',
          filename: filename || 'invoice.pdf'
        }
      };

      const response = await axios.post(
        `${this.baseUrl}/messages`,
        {
          messaging_product: 'whatsapp',
          recipient_type: 'individual',
          ...whatsappMessage
        },
        {
          headers: {
            'Authorization': `Bearer ${this.config.accessToken}`,
            'Content-Type': 'application/json'
          }
        }
      );

      return response.data;
    } catch (error) {
      console.error('Error sending WhatsApp document:', error);
      throw new Error(`Failed to send WhatsApp document: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Upload media to WhatsApp Cloud API
   */
  async uploadMedia(file: File): Promise<string> {
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('type', file.type);
      formData.append('messaging_product', 'whatsapp');

      const response = await axios.post(
        `https://graph.facebook.com/v17.0/${this.config.phoneNumberId}/media`,
        formData,
        {
          headers: {
            'Authorization': `Bearer ${this.config.accessToken}`,
            'Content-Type': 'multipart/form-data'
          }
        }
      );

      return response.data.id;
    } catch (error) {
      console.error('Error uploading media to WhatsApp:', error);
      throw new Error(`Failed to upload media: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Send document using media ID
   */
  async sendDocumentByMediaId(to: string, mediaId: string, caption?: string, filename?: string): Promise<any> {
    try {
      const whatsappMessage = {
        to: this.formatPhoneNumber(to),
        type: 'document',
        document: {
          id: mediaId,
          caption: caption || 'Invoice PDF',
          filename: filename || 'invoice.pdf'
        }
      };

      const response = await axios.post(
        `${this.baseUrl}/messages`,
        {
          messaging_product: 'whatsapp',
          recipient_type: 'individual',
          ...whatsappMessage
        },
        {
          headers: {
            'Authorization': `Bearer ${this.config.accessToken}`,
            'Content-Type': 'application/json'
          }
        }
      );

      return response.data;
    } catch (error) {
      console.error('Error sending WhatsApp document by media ID:', error);
      throw new Error(`Failed to send document: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Send invoice with custom template
   */
  async sendInvoiceMessage(to: string, invoiceData: {
    invoiceNumber: string;
    patientName: string;
    amount: string;
    documentUrl?: string;
  }): Promise<any> {
    const formattedPhone = this.formatPhoneNumber(to);
    
    try {
      // Send text message with invoice details
      const message = `🏥 *KBR Hospital - Invoice*

📋 *Invoice #:* ${invoiceData.invoiceNumber}
👤 *Patient:* ${invoiceData.patientName}
💰 *Amount:* ${invoiceData.amount}

Thank you for choosing KBR Hospital for your healthcare needs.

${invoiceData.documentUrl ? 'Your invoice PDF is attached below.' : ''}`;

      // First send the text message
      const textResult = await this.sendTextMessage(formattedPhone, message);
      
      // Then send the PDF document if URL is provided
      if (invoiceData.documentUrl) {
        try {
          await this.sendDocument(
            formattedPhone, 
            invoiceData.documentUrl, 
            `Invoice ${invoiceData.invoiceNumber} - ${invoiceData.patientName}`,
            `invoice_${invoiceData.invoiceNumber}.pdf`
          );
          return { 
            success: true, 
            message: 'Invoice text and PDF sent successfully via WhatsApp',
            textMessageId: textResult?.messages?.[0]?.id
          };
        } catch (documentError) {
          console.error('Failed to send document, but text message was sent:', documentError);
          // We succeeded with text at least
          return { 
            success: true, 
            documentError: true,
            message: 'Invoice details sent via WhatsApp, but PDF attachment failed',
            error: documentError instanceof Error ? documentError.message : 'Unknown error',
            textMessageId: textResult?.messages?.[0]?.id
          };
        }
      }

      return { 
        success: true, 
        message: 'Invoice details sent successfully via WhatsApp',
        textOnly: true,
        textMessageId: textResult?.messages?.[0]?.id
      };
    } catch (error) {
      console.error('Error sending invoice via WhatsApp:', error);
      throw new Error(`WhatsApp message failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Format phone number to international format
   */
  private formatPhoneNumber(phoneNumber: string): string {
    // Remove any non-numeric characters
    let formatted = phoneNumber.replace(/\D/g, '');
    
    // If it starts with 0, replace with country code (assuming India +91)
    if (formatted.startsWith('0')) {
      formatted = '91' + formatted.substring(1);
    }
    
    // If it doesn't start with country code, add India country code
    if (!formatted.startsWith('91') && formatted.length === 10) {
      formatted = '91' + formatted;
    }
    
    return formatted;
  }

  /**
   * Validate phone number format
   */
  isValidPhoneNumber(phoneNumber: string): boolean {
    const formatted = this.formatPhoneNumber(phoneNumber);
    // Indian mobile numbers are 10 digits + country code (91)
    return /^91[6-9]\d{9}$/.test(formatted);
  }
}

// Singleton instance
let whatsappService: WhatsAppService | null = null;

export const initializeWhatsAppService = (config: WhatsAppConfig) => {
  whatsappService = new WhatsAppService(config);
  return whatsappService;
};

export const getWhatsAppService = (): WhatsAppService => {
  if (!whatsappService) {
    throw new Error('WhatsApp service not initialized. Call initializeWhatsAppService first.');
  }
  return whatsappService;
};

export default WhatsAppService;