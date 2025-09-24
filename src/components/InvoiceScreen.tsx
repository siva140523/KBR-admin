import { ArrowLeft, Download, Mail, Building2, Phone, MapPin } from 'lucide-react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { toast } from 'sonner@2.0.3';

interface InvoiceScreenProps {
  invoice: {
    id: string;
    appointmentId: string;
    patientName: string;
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

  const handleDownload = () => {
    toast.success('Invoice PDF downloaded successfully');
    // In a real app, this would generate and download PDF
  };

  const handleEmail = () => {
    toast.success('Invoice sent to patient email');
    // In a real app, this would send invoice via email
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
        <div className="flex space-x-2">
          <Button variant="outline" size="sm" onClick={handleEmail}>
            <Mail className="h-4 w-4 mr-1" />
            Email
          </Button>
          <Button size="sm" onClick={handleDownload}>
            <Download className="h-4 w-4 mr-1" />
            Download
          </Button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4">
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