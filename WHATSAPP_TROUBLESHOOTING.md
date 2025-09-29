# WhatsApp Integration Troubleshooting Guide

If you're experiencing issues with the WhatsApp invoice sending feature, follow this troubleshooting guide to identify and resolve common problems.

## Common Issues and Solutions

### 1. "WhatsApp is not configured" Error

**Symptoms:**
- Error message: "WhatsApp is not configured. Please contact your administrator."
- WhatsApp button is disabled

**Solutions:**
- Verify that your `.env` file contains all required WhatsApp API credentials:
  ```
  VITE_WHATSAPP_ACCESS_TOKEN=your_token_here
  VITE_WHATSAPP_PHONE_NUMBER_ID=your_phone_number_id_here
  ```
- Check that your WhatsApp Business API account is active
- Restart the development server after updating environment variables

### 2. "Uploading PDF to server..." Gets Stuck

**Symptoms:**
- Loading indicator shows indefinitely
- Toast message remains showing "Uploading PDF to server..."
- No error is displayed

**Solutions:**
- Check Firebase Storage permissions in Firebase Console
- Verify that your Firebase storage bucket is correctly configured:
  ```
  VITE_FIREBASE_STORAGE_BUCKET=your_firebase_storage_bucket
  ```
- Check browser console for CORS errors
- Try refreshing the page and sending again
- Verify your internet connection

### 3. "Failed to send WhatsApp message" Error

**Symptoms:**
- Error appears after attempting to send
- PDF may have been generated but message failed

**Solutions:**
- Verify the phone number is in correct format (with country code)
- Check that the WhatsApp API credentials are valid and not expired
- Confirm the WhatsApp Business account has remaining message quota
- Try with a different phone number to rule out recipient issues
- Check Meta Developer Dashboard for API status or issues

### 4. PDF Generation Fails

**Symptoms:**
- Error about PDF generation or element not found
- Process fails before uploading step

**Solutions:**
- Make sure the invoice element has fully loaded before generating PDF
- Check that all invoice data is available and properly formatted
- Try adjusting the delay before PDF generation (`pdfGenerationDelay` setting)
- Verify that html2canvas and jsPDF libraries are properly installed

### 5. Phone Number Validation Issues

**Symptoms:**
- Error about invalid phone number
- Button remains disabled despite entering a number

**Solutions:**
- Ensure phone number is entered in correct format
- For Indian numbers: 10 digits starting with 6-9
- If using international format, include country code
- Remove any spaces, dashes or special characters

### 6. Rate Limiting or Permission Issues

**Symptoms:**
- Error messages about rate limits or permissions
- Error code 429 (Too Many Requests)

**Solutions:**
- Wait before trying again (WhatsApp API has rate limits)
- Check your WhatsApp Business API permissions
- Verify your account is in good standing
- For production use, consider implementing a queue system

## Development Testing Tips

1. **Use Test Credentials:**
   - Meta/Facebook provides test credentials for WhatsApp Business API
   - Use these in development to avoid charges

2. **Enable Debug Mode:**
   - Set `VITE_WHATSAPP_DEBUG=true` in your `.env` file
   - Check browser console for detailed logs

3. **Test with Your Own Number:**
   - During development, test by sending to your own WhatsApp number
   - Avoid sending test messages to actual patients

4. **Inspect Network Requests:**
   - Use browser dev tools to inspect API requests
   - Look for error details in response payloads

## Still Having Problems?

If problems persist after trying these solutions:

1. Check the browser console for detailed error messages
2. Review WhatsApp Business API documentation for changes
3. Verify your API credentials and permissions in Meta Developer Dashboard
4. Consider implementing more detailed logging in the WhatsApp service
5. Contact your WhatsApp Business Solution Provider for support

## Contacting Support

For issues related to:

- **WhatsApp API credentials**: Contact your WhatsApp Business Solution Provider
- **Application integration**: Contact the development team
- **PDF generation**: Check browser console logs and provide screenshots

Include the following when reporting issues:
- Error messages (exact text)
- Steps to reproduce
- Phone number format used (obscure sensitive parts)
- Browser and device information