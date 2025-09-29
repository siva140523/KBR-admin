// WhatsApp Configuration

// Get environment variables (fallback for development)
const getEnvVar = (key: string, defaultValue: string = '') => {
  try {
    return (import.meta as any).env?.[key] || defaultValue;
  } catch {
    return defaultValue;
  }
};

// Enable debug/mock mode for development (set to true to use mocks without real API credentials)
const DEBUG_MODE = true;

export const whatsappConfig = {
  accessToken: DEBUG_MODE ? 'DEBUG_MODE_TOKEN' : getEnvVar('VITE_WHATSAPP_ACCESS_TOKEN'),
  phoneNumberId: DEBUG_MODE ? '123456789012345' : getEnvVar('VITE_WHATSAPP_PHONE_NUMBER_ID'),
  webhookVerifyToken: getEnvVar('VITE_WHATSAPP_WEBHOOK_VERIFY_TOKEN'),
  businessPhone: getEnvVar('VITE_WHATSAPP_BUSINESS_PHONE', '+919988776655'),
  apiVersion: getEnvVar('VITE_WHATSAPP_API_VERSION', 'v17.0'),
  fileUploadServiceUrl: getEnvVar('VITE_FILE_UPLOAD_SERVICE_URL'),
  debugMode: DEBUG_MODE
};

// Validate configuration
export const isWhatsAppConfigured = (): boolean => {
  // In debug mode, always return true to allow testing without real credentials
  if (whatsappConfig.debugMode) {
    console.log('WhatsApp running in DEBUG mode - API calls will be mocked');
    return true;
  }
  return !!(whatsappConfig.accessToken && whatsappConfig.phoneNumberId);
};

// Get configuration with validation
export const getValidatedWhatsAppConfig = () => {
  if (!isWhatsAppConfigured()) {
    throw new Error(
      'WhatsApp is not properly configured. Please set VITE_WHATSAPP_ACCESS_TOKEN and VITE_WHATSAPP_PHONE_NUMBER_ID in your environment variables.'
    );
  }
  return whatsappConfig;
};