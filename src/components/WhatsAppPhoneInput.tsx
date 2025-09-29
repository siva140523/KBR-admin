// WhatsApp Phone Input Component
import React, { useState } from 'react';
import { Phone, Send } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Card } from './ui/card';
import { Alert, AlertDescription } from './ui/alert';

interface WhatsAppPhoneInputProps {
  onSend: (phoneNumber: string) => Promise<void>;
  isSending: boolean;
  isConfigured: boolean;
  defaultPhone?: string;
  title?: string;
  description?: string;
}

export const WhatsAppPhoneInput: React.FC<WhatsAppPhoneInputProps> = ({
  onSend,
  isSending,
  isConfigured,
  defaultPhone = '',
  title = 'Send via WhatsApp',
  description = 'Enter the patient\'s WhatsApp number to send the invoice'
}) => {
  const [phoneNumber, setPhoneNumber] = useState(defaultPhone);
  const [error, setError] = useState<string>('');

  const validatePhoneNumber = (phone: string): boolean => {
    // Remove any non-numeric characters
    const cleaned = phone.replace(/\D/g, '');
    
    // Check if it's a valid Indian mobile number (10 digits starting with 6-9)
    if (cleaned.length === 10 && /^[6-9]/.test(cleaned)) {
      return true;
    }
    
    // Check if it's already in international format (12 digits starting with 91)
    if (cleaned.length === 12 && cleaned.startsWith('91') && /^91[6-9]/.test(cleaned)) {
      return true;
    }
    
    // Check if it's a full international format with country code (e.g., +91)
    if (cleaned.length >= 12 && /^\d+$/.test(cleaned)) {
      return true;
    }
    
    return false;
  };

  const formatPhoneNumber = (phone: string): string => {
    const cleaned = phone.replace(/\D/g, '');
    
    if (cleaned.length <= 10) {
      // Format as (XXX) XXX-XXXX for display
      if (cleaned.length >= 6) {
        return `${cleaned.slice(0, 3)}-${cleaned.slice(3, 6)}-${cleaned.slice(6)}`;
      } else if (cleaned.length >= 3) {
        return `${cleaned.slice(0, 3)}-${cleaned.slice(3)}`;
      }
      return cleaned;
    } else {
      // International format
      return `+${cleaned.slice(0, 2)} ${cleaned.slice(2, 5)}-${cleaned.slice(5, 8)}-${cleaned.slice(8)}`;
    }
  };

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setPhoneNumber(value);
    setError('');
  };

  const formatForWhatsApp = (phone: string): string => {
    // Remove any non-numeric characters
    const cleaned = phone.replace(/\D/g, '');
    
    // If it's a 10-digit Indian number, prefix with 91
    if (cleaned.length === 10 && /^[6-9]/.test(cleaned)) {
      return `91${cleaned}`;
    }
    
    // If it already has 91 prefix or is in another international format, return as is
    return cleaned;
  };

  const handleSend = async () => {
    if (!isConfigured) {
      setError('WhatsApp is not configured. Please contact your administrator.');
      return;
    }

    if (!phoneNumber.trim()) {
      setError('Please enter a phone number');
      return;
    }

    if (!validatePhoneNumber(phoneNumber)) {
      setError('Please enter a valid mobile number (10 digits for Indian numbers)');
      return;
    }

    try {
      setError('');
      // Format the number for WhatsApp API before sending
      const formattedNumber = formatForWhatsApp(phoneNumber);
      console.log('WhatsAppPhoneInput: sending formatted number:', formattedNumber);
      await onSend(formattedNumber);
      // Don't clear the phone number in case user wants to send to same number again
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Failed to send via WhatsApp');
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !isSending) {
      handleSend();
    }
  };

  if (!isConfigured) {
    return (
      <Card className="p-4">
        <Alert>
          <Phone className="h-4 w-4" />
          <AlertDescription>
            WhatsApp integration is not configured. Please contact your administrator to set up WhatsApp API credentials.
          </AlertDescription>
        </Alert>
      </Card>
    );
  }

  return (
    <Card className="p-4">
      <div className="space-y-4">
        <div>
          <h3 className="font-medium text-gray-900 flex items-center space-x-2">
            <Phone className="h-4 w-4 text-green-600" />
            <span>{title}</span>
          </h3>
          <p className="text-sm text-gray-600 mt-1">{description}</p>
        </div>

        <div className="space-y-3">
          <div>
            <Label htmlFor="whatsapp-phone" className="text-sm font-medium">
              WhatsApp Phone Number
            </Label>
            <div className="mt-1 relative">
              <Input
                id="whatsapp-phone"
                type="tel"
                placeholder="Enter phone number (e.g., 9876543210)"
                value={phoneNumber}
                onChange={handlePhoneChange}
                onKeyPress={handleKeyPress}
                className={`pl-12 ${error ? 'border-red-500' : ''}`}
                disabled={isSending}
              />
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <span className="text-gray-500 text-sm">+91</span>
              </div>
            </div>
            {phoneNumber && validatePhoneNumber(phoneNumber) && (
              <p className="text-xs text-green-600 mt-1">
                ✓ Will send to: +{formatForWhatsApp(phoneNumber).substring(0, 2)} {formatPhoneNumber(phoneNumber.replace(/\D/g, ''))}
              </p>
            )}
          </div>

          {error && (
            <Alert className="border-red-200 bg-red-50">
              <AlertDescription className="text-red-600 text-sm">
                {error}
              </AlertDescription>
            </Alert>
          )}

          <Button
            onClick={handleSend}
            disabled={isSending || !phoneNumber.trim() || !validatePhoneNumber(phoneNumber)}
            className="w-full bg-green-600 hover:bg-green-700 text-white"
          >
            {isSending ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                Sending via WhatsApp...
              </>
            ) : (
              <>
                <Send className="h-4 w-4 mr-2" />
                Send Invoice via WhatsApp
              </>
            )}
          </Button>
        </div>

        <div className="text-xs text-gray-500 space-y-1">
          <p>• Phone number should be 10 digits starting with 6, 7, 8, or 9</p>
          <p>• The patient will receive both a message and the PDF invoice</p>
          <p>• Make sure the patient has WhatsApp on this number</p>
        </div>
      </div>
    </Card>
  );
};

export default WhatsAppPhoneInput;