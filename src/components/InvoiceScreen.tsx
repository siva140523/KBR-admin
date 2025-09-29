import { ArrowLeft, Download, Mail, Building2, Phone, MapPin } from 'lucide-react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { toast } from 'sonner';
import { WhatsAppPhoneInput } from './WhatsAppPhoneInput';
import { useWhatsAppIntegration } from '../hooks/useWhatsAppIntegration';
import pdfService from '../services/pdfService';
import { useState } from 'react';

interface InvoiceScreenProps {
  invoice: {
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
  };
  onBack: () => void;
}

export function InvoiceScreen({ invoice, onBack }: InvoiceScreenProps) {
  const [showWhatsAppInput, setShowWhatsAppInput] = useState(false);
  const { sendInvoiceViaWhatsApp, isSending, isConfigured, validatePhoneNumber } = useWhatsAppIntegration();

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR'
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const handleDownload = async () => {
    try {
      // Generate and download PDF
      const pdfBlob = pdfService.generateInvoicePDF(invoice);
      const filename = `invoice_${invoice.id}.pdf`;
      pdfService.downloadPDF(pdfBlob, filename);
      toast.success('Invoice PDF downloaded successfully');
    } catch (error) {
      toast.error('Failed to generate PDF');
      console.error('PDF generation error:', error);
    }
  };

  const handleEmail = () => {
    toast.success('Invoice sent to patient email');
    // In a real app, this would send invoice via email
  };

  const handleWhatsAppSend = async (phoneNumber: string) => {
    try {
      await sendInvoiceViaWhatsApp(phoneNumber, invoice);
      setShowWhatsAppInput(false);
    } catch (error) {
      console.error('WhatsApp send error:', error);
      // Error is already handled in the hook with toast
    }
  };

  const handleWhatsAppClick = () => {
    // Always show the phone input to ensure we have the correct WhatsApp number
    // Even if we have a patient phone, it might not be their WhatsApp number
    setShowWhatsAppInput(true);
    
    // Pre-populate with the patient's phone if available
    // But allow the user to modify it if needed
  };

  return (
    <div className="flex flex-col h-full bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-4 py-4 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <Button variant="ghost" size="sm" onClick={onBack} className="p-2">
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="text-lg font-medium">Invoice</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={handleEmail}>
            <Mail className="h-4 w-4 mr-1" />
            Email
          </Button>
          <Button 
            variant="outline" 
            size="sm" 
            onClick={handleWhatsAppClick}
            disabled={isSending}
            className="bg-green-50 border-green-200 text-green-700 hover:bg-green-100"
          >
            {isSending ? (
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-green-600 mr-1"></div>
            ) : (
              <Phone className="h-4 w-4 mr-1" />
            )}
            WhatsApp
          </Button>
          <Button size="sm" onClick={handleDownload}>
            <Download className="h-4 w-4 mr-1" />
            Download
          </Button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* WhatsApp Phone Input Modal */}
        {showWhatsAppInput && (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <h3 className="font-medium">Send via WhatsApp</h3>
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => setShowWhatsAppInput(false)}
                disabled={isSending}
              >
                Cancel
              </Button>
            </div>
            <WhatsAppPhoneInput
              onSend={handleWhatsAppSend}
              isSending={isSending}
              isConfigured={isConfigured}
              defaultPhone={invoice.patientPhone || ''}
              title="Send Invoice via WhatsApp"
              description={`Send invoice #${invoice.id} to ${invoice.patientName}'s WhatsApp`}
            />
          </div>
        )}
        
        <Card className="p-6 bg-white">
          {/* Hospital Header */}
          <div className="border-b pb-6 mb-6">
            <div className="flex items-start space-x-4">
              <div className="bg-blue-600 p-3 rounded-lg">
                <Building2 className="h-8 w-8 text-white" />
              </div>
              <div className="flex-1">
                <h1 className="text-xl font-bold text-gray-900">KBR Hospital</h1>
                <p className="text-gray-600 mt-1">Advanced Medical Care Center</p>
                <div className="mt-3 space-y-1 text-sm text-gray-500">
                  <div className="flex items-center space-x-2">
                    <MapPin className="h-4 w-4" />
                    <span>123 Medical Center Dr, Health City, HC 12345</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Phone className="h-4 w-4" />
                    <span>+91 9988776655</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Invoice Details */}
          <div className="grid grid-cols-2 gap-6 mb-6">
            <div>
              <h3 className="font-medium text-gray-900 mb-2">Invoice Details</h3>
              <div className="space-y-1 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-500">Invoice #:</span>
                  <span className="font-mono">INV-{invoice.id}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Date Issued:</span>
                  <span>{formatDate(invoice.createdAt)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Payment ID:</span>
                  <span className="font-mono text-xs">{invoice.paymentId}</span>
                </div>
              </div>
            </div>
            
            <div>
              <h3 className="font-medium text-gray-900 mb-2">Patient Details</h3>
              <div className="space-y-1 text-sm">
                <div>
                  <span className="text-gray-500">Name: </span>
                  <span>{invoice.patientName}</span>
                </div>
                <div>
                  <span className="text-gray-500">Appointment: </span>
                  <span>#{invoice.appointmentId}</span>
                </div>
                {invoice.patientPhone && (
                  <div>
                    <span className="text-gray-500">Phone: </span>
                    <span>{invoice.patientPhone}</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Appointment Details */}
          <div className="border-t border-b py-6 mb-6">
            <h3 className="font-medium text-gray-900 mb-4">Service Details</h3>
            <div className="bg-gray-50 p-4 rounded-lg">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-gray-500">Doctor:</span>
                  <p className="font-medium">{invoice.doctorName}</p>
                </div>
                <div>
                  <span className="text-gray-500">Service:</span>
                  <p className="font-medium">Medical Consultation</p>
                </div>
                <div>
                  <span className="text-gray-500">Date:</span>
                  <p className="font-medium">{formatDate(invoice.appointmentDate)}</p>
                </div>
                <div>
                  <span className="text-gray-500">Time:</span>
                  <p className="font-medium">{invoice.appointmentTime}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Billing Summary */}
          <div className="space-y-3">
            <h3 className="font-medium text-gray-900">Billing Summary</h3>
            
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Consultation Fee</span>
                <span>{formatCurrency(invoice.consultationFee)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span>Platform Fee</span>
                <span>₹0.00</span>
              </div>
              <div className="flex justify-between text-sm">
                <span>Taxes</span>
                <span>₹0.00</span>
              </div>
              
              <div className="border-t pt-2">
                <div className="flex justify-between font-medium">
                  <span>Total Amount</span>
                  <span>{formatCurrency(invoice.consultationFee)}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Payment Status */}
          <div className="mt-6 pt-6 border-t">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-sm text-gray-500">Payment Status</span>
                <div className="flex items-center space-x-2 mt-1">
                  <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs ${
                    invoice.paymentStatus === 'Paid' 
                      ? 'bg-green-100 text-green-800' 
                      : 'bg-yellow-100 text-yellow-800'
                  }`}>
                    {invoice.paymentStatus}
                  </span>
                  <span className="text-sm text-gray-500">via {invoice.paymentMethod}</span>
                </div>
              </div>
              <div className="text-right">
                <span className="text-sm text-gray-500">Amount Paid</span>
                <p className="font-medium text-green-600">{formatCurrency(invoice.consultationFee)}</p>
              </div>
            </div>
          </div>

          {/* WhatsApp Phone Input Section */}
          {showWhatsAppInput && (
            <div className="mt-6 pt-6 border-t">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <h3 className="font-medium">Send via WhatsApp</h3>
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    onClick={() => setShowWhatsAppInput(false)}
                    disabled={isSending}
                  >
                    Cancel
                  </Button>
                </div>
                <WhatsAppPhoneInput
                  onSend={handleWhatsAppSend}
                  isSending={isSending}
                  isConfigured={isConfigured}
                  defaultPhone={invoice.patientPhone || ''}
                  title="Send Invoice via WhatsApp"
                  description={`Send invoice #${invoice.id} to ${invoice.patientName}'s WhatsApp`}
                />
              </div>
            </div>
          )}

          {/* Footer */}
          <div className="mt-8 pt-6 border-t text-center text-xs text-gray-500">
            <p>Thank you for choosing HealthCare Plus for your medical needs.</p>
            <p className="mt-1">This is a computer-generated invoice and does not require a signature.</p>
          </div>
        </Card>
      </div>
    </div>
  );
}