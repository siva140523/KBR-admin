// WhatsApp Integration Test Component
import React, { useState } from 'react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Alert, AlertDescription } from './ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Badge } from './ui/badge';
import { CheckCircle, XCircle, Loader2, Phone, MessageCircle, FileText, Settings } from 'lucide-react';
import { useWhatsAppIntegration } from '../hooks/useWhatsAppIntegration';
import { testWhatsAppIntegration, validateWhatsAppSetup } from '../utils/whatsappTestUtils';
import { whatsappConfig } from '../config/whatsappConfig';

interface WhatsAppTestComponentProps {
  onClose?: () => void;
}

export const WhatsAppTestComponent: React.FC<WhatsAppTestComponentProps> = ({ onClose }) => {
  const [testPhone, setTestPhone] = useState('');
  const [testMessage, setTestMessage] = useState('Hello from KBR Hospital! This is a test message.');
  const [isRunningTest, setIsRunningTest] = useState(false);
  const [testResults, setTestResults] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState('config');

  const { 
    isConfigured, 
    sendTextMessage, 
    sendInvoiceViaWhatsApp, 
    validatePhoneNumber,
    isSending 
  } = useWhatsAppIntegration();

  // Demo invoice data
  const demoInvoice = {
    id: 'TEST001',
    appointmentId: 'APT001',
    patientName: 'Test Patient',
    patientPhone: testPhone,
    doctorName: 'Dr. Test Doctor',
    consultationFee: 500,
    paymentId: 'PAY_TEST_001',
    paymentStatus: 'Paid' as const,
    paymentMethod: 'UPI',
    createdAt: new Date().toISOString(),
    appointmentDate: new Date().toISOString(),
    appointmentTime: '10:30 AM'
  };

  const handleConfigTest = () => {
    const isValid = validateWhatsAppSetup();
    setTestResults([{
      test: 'Configuration Validation',
      status: isValid ? 'success' : 'failed',
      message: isValid ? 'Configuration is valid' : 'Configuration has issues',
      timestamp: new Date().toISOString()
    }]);
  };

  const handleFullTest = async () => {
    if (!testPhone) {
      alert('Please enter a test phone number');
      return;
    }

    setIsRunningTest(true);
    setTestResults([]);

    try {
      const result = await testWhatsAppIntegration(testPhone);
      setTestResults([{
        test: 'Full Integration Test',
        status: result.success ? 'success' : 'failed',
        message: result.message,
        timestamp: new Date().toISOString()
      }]);
    } catch (error) {
      setTestResults([{
        test: 'Full Integration Test',
        status: 'failed',
        message: error instanceof Error ? error.message : 'Unknown error',
        timestamp: new Date().toISOString()
      }]);
    } finally {
      setIsRunningTest(false);
    }
  };

  const handleSendTestMessage = async () => {
    if (!testPhone || !testMessage) {
      alert('Please enter phone number and message');
      return;
    }

    try {
      await sendTextMessage(testPhone, testMessage);
      setTestResults(prev => [...prev, {
        test: 'Test Message',
        status: 'success',
        message: 'Message sent successfully',
        timestamp: new Date().toISOString()
      }]);
    } catch (error) {
      setTestResults(prev => [...prev, {
        test: 'Test Message',
        status: 'failed',
        message: error instanceof Error ? error.message : 'Failed to send message',
        timestamp: new Date().toISOString()
      }]);
    }
  };

  const handleSendTestInvoice = async () => {
    if (!testPhone) {
      alert('Please enter a test phone number');
      return;
    }

    try {
      await sendInvoiceViaWhatsApp(testPhone, demoInvoice);
      setTestResults(prev => [...prev, {
        test: 'Test Invoice',
        status: 'success',
        message: 'Invoice sent successfully',
        timestamp: new Date().toISOString()
      }]);
    } catch (error) {
      setTestResults(prev => [...prev, {
        test: 'Test Invoice',
        status: 'failed',
        message: error instanceof Error ? error.message : 'Failed to send invoice',
        timestamp: new Date().toISOString()
      }]);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-4 space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold flex items-center space-x-2">
          <MessageCircle className="h-6 w-6 text-green-600" />
          <span>WhatsApp Integration Test</span>
        </h2>
        {onClose && (
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
        )}
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="config" className="flex items-center space-x-2">
            <Settings className="h-4 w-4" />
            <span>Config</span>
          </TabsTrigger>
          <TabsTrigger value="message" className="flex items-center space-x-2">
            <MessageCircle className="h-4 w-4" />
            <span>Message</span>
          </TabsTrigger>
          <TabsTrigger value="invoice" className="flex items-center space-x-2">
            <FileText className="h-4 w-4" />
            <span>Invoice</span>
          </TabsTrigger>
          <TabsTrigger value="results" className="flex items-center space-x-2">
            <CheckCircle className="h-4 w-4" />
            <span>Results</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="config" className="space-y-4">
          <Card className="p-6">
            <h3 className="font-semibold text-lg mb-4">Configuration Status</h3>
            
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <span>WhatsApp Service Status</span>
                <Badge variant={isConfigured ? "default" : "destructive"}>
                  {isConfigured ? "Configured" : "Not Configured"}
                </Badge>
              </div>
              
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <span>Access Token</span>
                <Badge variant={whatsappConfig.accessToken ? "default" : "destructive"}>
                  {whatsappConfig.accessToken ? "Set" : "Missing"}
                </Badge>
              </div>
              
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <span>Phone Number ID</span>
                <Badge variant={whatsappConfig.phoneNumberId ? "default" : "destructive"}>
                  {whatsappConfig.phoneNumberId ? "Set" : "Missing"}
                </Badge>
              </div>
              
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <span>Business Phone</span>
                <span className="text-sm font-mono">{whatsappConfig.businessPhone}</span>
              </div>
            </div>

            <Button onClick={handleConfigTest} className="w-full mt-4">
              Test Configuration
            </Button>
          </Card>
        </TabsContent>

        <TabsContent value="message" className="space-y-4">
          <Card className="p-6">
            <h3 className="font-semibold text-lg mb-4">Send Test Message</h3>
            
            <div className="space-y-4">
              <div>
                <Label htmlFor="test-phone">Test Phone Number</Label>
                <Input
                  id="test-phone"
                  type="tel"
                  placeholder="9876543210"
                  value={testPhone}
                  onChange={(e) => setTestPhone(e.target.value)}
                  className="mt-1"
                />
                {testPhone && (
                  <p className="text-sm mt-1">
                    {validatePhoneNumber(testPhone) ? (
                      <span className="text-green-600">✓ Valid number</span>
                    ) : (
                      <span className="text-red-600">✗ Invalid number format</span>
                    )}
                  </p>
                )}
              </div>
              
              <div>
                <Label htmlFor="test-message">Test Message</Label>
                <textarea
                  id="test-message"
                  className="w-full mt-1 p-2 border rounded-md"
                  rows={3}
                  value={testMessage}
                  onChange={(e) => setTestMessage(e.target.value)}
                />
              </div>
              
              <Button 
                onClick={handleSendTestMessage} 
                disabled={isSending || !testPhone || !validatePhoneNumber(testPhone)}
                className="w-full"
              >
                {isSending ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Sending...
                  </>
                ) : (
                  <>
                    <Phone className="h-4 w-4 mr-2" />
                    Send Test Message
                  </>
                )}
              </Button>
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="invoice" className="space-y-4">
          <Card className="p-6">
            <h3 className="font-semibold text-lg mb-4">Send Test Invoice</h3>
            
            <div className="space-y-4">
              <div>
                <Label htmlFor="invoice-phone">Patient Phone Number</Label>
                <Input
                  id="invoice-phone"
                  type="tel"
                  placeholder="9876543210"
                  value={testPhone}
                  onChange={(e) => setTestPhone(e.target.value)}
                  className="mt-1"
                />
              </div>
              
              <div className="p-4 bg-gray-50 rounded-lg">
                <h4 className="font-medium mb-2">Demo Invoice Details:</h4>
                <div className="text-sm space-y-1">
                  <p><strong>Invoice ID:</strong> {demoInvoice.id}</p>
                  <p><strong>Patient:</strong> {demoInvoice.patientName}</p>
                  <p><strong>Doctor:</strong> {demoInvoice.doctorName}</p>
                  <p><strong>Amount:</strong> ₹{demoInvoice.consultationFee}</p>
                  <p><strong>Status:</strong> {demoInvoice.paymentStatus}</p>
                </div>
              </div>
              
              <Button 
                onClick={handleSendTestInvoice}
                disabled={isSending || !testPhone || !validatePhoneNumber(testPhone)}
                className="w-full"
              >
                {isSending ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Sending Invoice...
                  </>
                ) : (
                  <>
                    <FileText className="h-4 w-4 mr-2" />
                    Send Test Invoice
                  </>
                )}
              </Button>
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="results" className="space-y-4">
          <Card className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-lg">Test Results</h3>
              <Button 
                onClick={handleFullTest}
                disabled={isRunningTest || !testPhone}
                variant="outline"
              >
                {isRunningTest ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Running Tests...
                  </>
                ) : (
                  'Run Full Test'
                )}
              </Button>
            </div>
            
            {testResults.length === 0 ? (
              <Alert>
                <AlertDescription>
                  No tests run yet. Use the tabs above to test different features or click "Run Full Test".
                </AlertDescription>
              </Alert>
            ) : (
              <div className="space-y-3">
                {testResults.map((result, index) => (
                  <div
                    key={index}
                    className={`p-4 rounded-lg border ${
                      result.status === 'success' 
                        ? 'bg-green-50 border-green-200' 
                        : 'bg-red-50 border-red-200'
                    }`}
                  >
                    <div className="flex items-center space-x-2 mb-2">
                      {result.status === 'success' ? (
                        <CheckCircle className="h-5 w-5 text-green-600" />
                      ) : (
                        <XCircle className="h-5 w-5 text-red-600" />
                      )}
                      <span className="font-medium">{result.test}</span>
                      <Badge variant={result.status === 'success' ? "default" : "destructive"}>
                        {result.status}
                      </Badge>
                    </div>
                    <p className="text-sm text-gray-600 mb-1">{result.message}</p>
                    <p className="text-xs text-gray-500">
                      {new Date(result.timestamp).toLocaleString()}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </TabsContent>
      </Tabs>

      {!isConfigured && (
        <Alert className="border-yellow-200 bg-yellow-50">
          <AlertDescription className="text-yellow-800">
            <strong>Setup Required:</strong> WhatsApp integration is not configured. 
            Please add your WhatsApp Business API credentials to the .env file and restart the application.
          </AlertDescription>
        </Alert>
      )}
    </div>
  );
};

export default WhatsAppTestComponent;