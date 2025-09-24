import { useState } from 'react';
import { ArrowLeft, CreditCard, Smartphone, Wallet, Shield, CheckCircle } from 'lucide-react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { RadioGroup, RadioGroupItem } from './ui/radio-group';
import { FirebaseService } from '../services/firebase';
import { toast } from 'sonner@2.0.3';

interface PaymentScreenProps {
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
  onPaymentSuccess: (paymentId: string) => void;
  onBack: () => void;
}

export function PaymentScreen({ appointmentData, onPaymentSuccess, onBack }: PaymentScreenProps) {
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [isProcessing, setIsProcessing] = useState(false);
  const [cardDetails, setCardDetails] = useState({
    number: '',
    expiry: '',
    cvv: '',
    name: ''
  });
  const [upiId, setUpiId] = useState('');

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR'
    }).format(amount);
  };

  const handlePayment = async () => {
    setIsProcessing(true);
    
    try {
      // Validate payment method specific fields
      if (paymentMethod === 'card') {
        if (!cardDetails.number || !cardDetails.expiry || !cardDetails.cvv || !cardDetails.name) {
          toast.error('Please fill in all card details');
          setIsProcessing(false);
          return;
        }
      } else if (paymentMethod === 'upi' && !upiId) {
        toast.error('Please enter UPI ID');
        setIsProcessing(false);
        return;
      }

      // Process payment through Firebase
      const paymentResult = await FirebaseService.processPayment({
        amount: appointmentData.consultationFee,
        method: paymentMethod,
        appointmentId: appointmentData.appointmentId
      });

      if (paymentResult.status === 'success') {
        // Create invoice
        const invoice = await FirebaseService.addInvoice({
          appointmentId: appointmentData.appointmentId,
          patientName: appointmentData.patientName,
          doctorName: appointmentData.doctorName,
          consultationFee: appointmentData.consultationFee,
          paymentId: paymentResult.paymentId,
          paymentStatus: 'Paid',
          paymentMethod: paymentMethod.toUpperCase(),
          appointmentDate: appointmentData.appointmentDate,
          appointmentTime: appointmentData.appointmentTime
        });

        // Add notifications
        await FirebaseService.addNotification({
          title: 'Payment Successful',
          message: `Payment of ${formatCurrency(appointmentData.consultationFee)} completed for appointment with ${appointmentData.doctorName}`,
          type: 'payment_success',
          recipientType: 'patient',
          isRead: false,
          appointmentId: appointmentData.appointmentId
        });

        await FirebaseService.addNotification({
          title: 'Payment Received',
          message: `Payment of ${formatCurrency(appointmentData.consultationFee)} received from ${appointmentData.patientName}`,
          type: 'payment_success',
          recipientType: 'admin',
          isRead: false,
          appointmentId: appointmentData.appointmentId
        });

        // Show success message first
        toast.success('Payment successful!');
        
        // Send invoice via email and WhatsApp (with loading toast)
        const toastId = toast.loading('Sending invoice to your email and WhatsApp...');
        
        try {
          console.log('Sending notifications with data:', {
            email: appointmentData.email,
            phone: appointmentData.contactNumber
          });
          
          const notificationResult = await FirebaseService.sendInvoiceNotifications({
            id: invoice.id,
            patientName: appointmentData.patientName,
            doctorName: appointmentData.doctorName,
            appointmentDate: appointmentData.appointmentDate,
            appointmentTime: appointmentData.appointmentTime,
            consultationFee: appointmentData.consultationFee,
            patientEmail: appointmentData.email,
            patientContactNumber: appointmentData.contactNumber
          });
          
          // Construct appropriate message based on what was sent
          let successMessage = 'Invoice created successfully!';
          if (notificationResult.emailSent && notificationResult.whatsappSent) {
            successMessage = 'Invoice sent successfully to your email and WhatsApp!';
          } else if (notificationResult.emailSent) {
            successMessage = 'Invoice sent successfully to your email!';
          } else if (notificationResult.whatsappSent) {
            successMessage = 'Invoice sent successfully to your WhatsApp!';
          }
          
          toast.success(successMessage, {
            id: toastId
          });
        } catch (notificationError) {
          console.error('Error sending invoice notifications:', notificationError);
          toast.error('We were unable to send invoice notifications. Please check your email later.', {
            id: toastId
          });
        }

        onPaymentSuccess(paymentResult.paymentId);
      }
    } catch (error) {
      console.error('Payment error:', error);
      toast.error('Payment failed. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-4 py-4 flex items-center space-x-3">
        <Button variant="ghost" size="sm" onClick={onBack} className="p-2">
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <h1 className="text-lg font-medium">Payment</h1>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* Appointment Summary */}
        <Card className="p-4">
          <h2 className="font-medium mb-3">Appointment Summary</h2>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-gray-600">Patient</span>
              <span>{appointmentData.patientName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Doctor</span>
              <span>{appointmentData.doctorName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Date & Time</span>
              <span>{appointmentData.appointmentDate} at {appointmentData.appointmentTime}</span>
            </div>
            <div className="border-t pt-2 mt-3">
              <div className="flex justify-between font-medium">
                <span>Consultation Fee</span>
                <span>{formatCurrency(appointmentData.consultationFee)}</span>
              </div>
            </div>
          </div>
        </Card>

        {/* Payment Methods */}
        <Card className="p-4">
          <h2 className="font-medium mb-3">Select Payment Method</h2>
          <RadioGroup value={paymentMethod} onValueChange={setPaymentMethod}>
            <div className="space-y-3">
              <div className="flex items-center space-x-3 p-3 border rounded-lg">
                <RadioGroupItem value="card" id="card" />
                <CreditCard className="h-5 w-5 text-blue-600" />
                <Label htmlFor="card" className="flex-1">Credit/Debit Card</Label>
              </div>
              
              <div className="flex items-center space-x-3 p-3 border rounded-lg">
                <RadioGroupItem value="upi" id="upi" />
                <Smartphone className="h-5 w-5 text-green-600" />
                <Label htmlFor="upi" className="flex-1">UPI</Label>
              </div>
              
              <div className="flex items-center space-x-3 p-3 border rounded-lg">
                <RadioGroupItem value="wallet" id="wallet" />
                <Wallet className="h-5 w-5 text-purple-600" />
                <Label htmlFor="wallet" className="flex-1">Digital Wallet</Label>
              </div>
            </div>
          </RadioGroup>
        </Card>

        {/* Payment Details */}
        {paymentMethod === 'card' && (
          <Card className="p-4">
            <h3 className="font-medium mb-3">Card Details</h3>
            <div className="space-y-3">
              <div>
                <Label>Card Number</Label>
                <Input
                  placeholder="1234 5678 9012 3456"
                  value={cardDetails.number}
                  onChange={(e) => setCardDetails(prev => ({ ...prev, number: e.target.value }))}
                  maxLength={19}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label>Expiry Date</Label>
                  <Input
                    placeholder="MM/YY"
                    value={cardDetails.expiry}
                    onChange={(e) => setCardDetails(prev => ({ ...prev, expiry: e.target.value }))}
                    maxLength={5}
                  />
                </div>
                <div>
                  <Label>CVV</Label>
                  <Input
                    placeholder="123"
                    value={cardDetails.cvv}
                    onChange={(e) => setCardDetails(prev => ({ ...prev, cvv: e.target.value }))}
                    maxLength={3}
                  />
                </div>
              </div>
              <div>
                <Label>Cardholder Name</Label>
                <Input
                  placeholder="John Doe"
                  value={cardDetails.name}
                  onChange={(e) => setCardDetails(prev => ({ ...prev, name: e.target.value }))}
                />
              </div>
            </div>
          </Card>
        )}

        {paymentMethod === 'upi' && (
          <Card className="p-4">
            <h3 className="font-medium mb-3">UPI Details</h3>
            <div>
              <Label>UPI ID</Label>
              <Input
                placeholder="example@paytm"
                value={upiId}
                onChange={(e) => setUpiId(e.target.value)}
              />
            </div>
          </Card>
        )}

        {paymentMethod === 'wallet' && (
          <Card className="p-4">
            <h3 className="font-medium mb-3">Select Wallet</h3>
            <div className="space-y-2">
              <div className="flex items-center justify-between p-3 border rounded-lg">
                <span>Paytm Wallet</span>
                <span className="text-sm text-gray-500">Balance: ₹500</span>
              </div>
              <div className="flex items-center justify-between p-3 border rounded-lg">
                <span>PhonePe Wallet</span>
                <span className="text-sm text-gray-500">Balance: ₹1,200</span>
              </div>
            </div>
          </Card>
        )}

        {/* Pay Button (Moved higher in the page) */}
        <Button 
          onClick={handlePayment} 
          disabled={isProcessing}
          className="w-full bg-green-600 hover:bg-green-700 my-4"
        >
          {isProcessing ? (
            <div className="flex items-center space-x-2">
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
              <span>Processing...</span>
            </div>
          ) : (
            <div className="flex items-center justify-center space-x-2">
              <span>Pay {formatCurrency(appointmentData.consultationFee)}</span>
            </div>
          )}
        </Button>
        
        {/* Security Info */}
        <div className="flex items-center space-x-2 px-4 py-3 bg-blue-50 rounded-lg">
          <Shield className="h-5 w-5 text-blue-600" />
          <span className="text-sm text-blue-800">Your payment is secured with end-to-end encryption</span>
        </div>
      </div>

      {/* Footer space (optional, to maintain some spacing at bottom) */}
      <div className="bg-white border-t border-gray-200 p-4">
      </div>
    </div>
  );
}