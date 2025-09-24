import { CheckCircle, Download, Mail, Calendar, User, Clock, CreditCard, Smartphone } from 'lucide-react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { toast } from 'sonner@2.0.3';

interface PaymentSuccessScreenProps {
  appointmentData: {
    patientName: string;
    doctorName: string;
    consultationFee: number;
    appointmentDate: string;
    appointmentTime: string;
    appointmentId: string;
    email?: string;
    contactNumber?: string;
  };
  paymentId: string;
  onDone: () => void;
}

export function PaymentSuccessScreen({ appointmentData, paymentId, onDone }: PaymentSuccessScreenProps) {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR'
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const handleDownloadInvoice = () => {
    toast.success('Invoice download started');
    // In a real app, this would trigger invoice PDF download
  };

  const handleEmailInvoice = () => {
    if (!appointmentData.email) {
      toast.error('No email address available. Please update your profile with an email address.');
      return;
    }
    
    toast.promise(
      // In a real app, this would be an actual API call
      new Promise(resolve => setTimeout(resolve, 1000)),
      {
        loading: `Sending invoice to ${appointmentData.email}...`,
        success: `Invoice sent to ${appointmentData.email} successfully!`,
        error: 'Failed to send invoice. Please try again.'
      }
    );
  };
  
  const handleWhatsAppInvoice = () => {
    if (!appointmentData.contactNumber) {
      toast.error('No phone number available. Please update your profile with a contact number.');
      return;
    }
    
    toast.promise(
      // In a real app, this would be an actual API call
      new Promise(resolve => setTimeout(resolve, 1000)),
      {
        loading: `Sending invoice to WhatsApp (${appointmentData.contactNumber})...`,
        success: `Invoice sent to WhatsApp (${appointmentData.contactNumber}) successfully!`,
        error: 'Failed to send WhatsApp message. Please try again.'
      }
    );
  };

  return (
    <div className="flex flex-col h-full bg-gray-50">
      {/* Success Header */}
      <div className="bg-gradient-to-r from-green-500 to-green-600 text-white px-4 py-8 text-center">
        <div className="flex justify-center mb-4">
          <div className="bg-white bg-opacity-20 p-3 rounded-full">
            <CheckCircle className="h-12 w-12" />
          </div>
        </div>
        <h1 className="text-xl font-medium mb-2">Payment Successful!</h1>
        <p className="text-green-100">Your appointment has been confirmed</p>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* Appointment Confirmation */}
        <Card className="p-4">
          <h2 className="font-medium mb-4 flex items-center space-x-2">
            <Calendar className="h-5 w-5 text-blue-600" />
            <span>Appointment Confirmed</span>
          </h2>
          
          <div className="space-y-3">
            <div className="flex items-center space-x-3">
              <User className="h-4 w-4 text-gray-500" />
              <div>
                <p className="text-sm text-gray-500">Patient</p>
                <p className="font-medium">{appointmentData.patientName}</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-3">
              <User className="h-4 w-4 text-gray-500" />
              <div>
                <p className="text-sm text-gray-500">Doctor</p>
                <p className="font-medium">{appointmentData.doctorName}</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-3">
              <Calendar className="h-4 w-4 text-gray-500" />
              <div>
                <p className="text-sm text-gray-500">Date</p>
                <p className="font-medium">{formatDate(appointmentData.appointmentDate)}</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-3">
              <Clock className="h-4 w-4 text-gray-500" />
              <div>
                <p className="text-sm text-gray-500">Time</p>
                <p className="font-medium">{appointmentData.appointmentTime}</p>
              </div>
            </div>
          </div>
        </Card>

        {/* Payment Details */}
        <Card className="p-4">
          <h2 className="font-medium mb-4 flex items-center space-x-2">
            <CreditCard className="h-5 w-5 text-green-600" />
            <span>Payment Details</span>
          </h2>
          
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-gray-600">Payment ID</span>
              <span className="font-mono text-sm">{paymentId}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Amount Paid</span>
              <span className="font-medium text-green-600">{formatCurrency(appointmentData.consultationFee)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Status</span>
              <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-green-100 text-green-800">
                <CheckCircle className="h-3 w-3 mr-1" />
                Paid
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Date & Time</span>
              <span className="text-sm">{new Date().toLocaleString('en-IN')}</span>
            </div>
          </div>
        </Card>

        {/* Next Steps */}
        <Card className="p-4">
          <h2 className="font-medium mb-3">What's Next?</h2>
          <div className="space-y-2 text-sm">
            {appointmentData.email && (
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-green-600 rounded-full"></div>
                <span>Your invoice has been sent to your email: {appointmentData.email}</span>
              </div>
            )}
            {appointmentData.contactNumber && (
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-green-600 rounded-full"></div>
                <span>Your invoice has been sent to your WhatsApp: {appointmentData.contactNumber}</span>
              </div>
            )}
            {!appointmentData.email && !appointmentData.contactNumber && (
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-yellow-600 rounded-full"></div>
                <span>Your invoice has been created. Download it below.</span>
              </div>
            )}
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
              <span>You'll receive a reminder 24 hours before your appointment</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
              <span>Please arrive 15 minutes early at the clinic</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
              <span>Bring a valid ID and your payment receipt</span>
            </div>
          </div>
        </Card>

        {/* Invoice Actions */}
        <Card className="p-4">
          <h2 className="font-medium mb-3">Invoice & Receipt</h2>
          <div className="grid grid-cols-3 gap-3">
            <Button
              variant="outline"
              onClick={handleDownloadInvoice}
              className="flex items-center space-x-2"
            >
              <Download className="h-4 w-4" />
              <span>Download</span>
            </Button>
            <Button
              variant="outline"
              onClick={handleEmailInvoice}
              className="flex items-center space-x-2"
            >
              <Mail className="h-4 w-4" />
              <span>Email</span>
            </Button>
            <Button
              variant="outline"
              onClick={handleWhatsAppInvoice}
              className="flex items-center space-x-2"
            >
              <Smartphone className="h-4 w-4" />
              <span>WhatsApp</span>
            </Button>
          </div>
        </Card>
      </div>

      {/* Done Button */}
      <div className="bg-white border-t border-gray-200 p-4">
        <Button onClick={onDone} className="w-full">
          Done
        </Button>
      </div>
    </div>
  );
}