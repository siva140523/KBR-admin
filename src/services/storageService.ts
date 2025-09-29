// Firebase Storage utility for WhatsApp PDF uploads
import { getStorage, ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { app } from './firebase';

/**
 * Upload a PDF to Firebase Storage for WhatsApp sharing
 * @param pdfBlob PDF blob to upload
 * @param filename Custom filename (optional)
 * @returns Promise with download URL
 */
export const uploadInvoicePDF = async (pdfBlob: Blob, filename?: string): Promise<string> => {
  try {
    // Get storage reference
    const storage = getStorage(app);
    
    // Generate filename if not provided
    const uniqueFilename = filename || `invoice_${Date.now()}.pdf`;
    const fullPath = `invoices/${uniqueFilename}`;
    const storageRef = ref(storage, fullPath);
    
    // Set metadata
    const metadata = {
      contentType: 'application/pdf',
      customMetadata: {
        'uploadDate': new Date().toISOString(),
        'purpose': 'whatsapp-invoice'
      }
    };
    
    // Upload PDF
    console.log(`Uploading invoice PDF to Firebase Storage: ${fullPath}`);
    const snapshot = await uploadBytes(storageRef, pdfBlob, metadata);
    
    // Get download URL
    const downloadURL = await getDownloadURL(snapshot.ref);
    console.log(`PDF uploaded successfully. Download URL: ${downloadURL}`);
    
    return downloadURL;
  } catch (error) {
    console.error('Error uploading invoice PDF:', error);
    throw new Error(`Failed to upload invoice PDF: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
};

/**
 * Creates a File object from a Blob
 * @param blob The source Blob
 * @param filename The filename to use
 * @returns File object
 */
export const blobToFile = (blob: Blob, filename: string): File => {
  return new File([blob], filename, { type: blob.type || 'application/pdf' });
};

/**
 * Generates a random invoice ID for testing
 * @returns Random invoice ID string
 */
export const generateTestInvoiceId = (): string => {
  const prefix = 'INV';
  const timestamp = Date.now().toString().substring(6);
  const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
  return `${prefix}${timestamp}${random}`;
};

/**
 * Cleans up temporary files from Firebase Storage
 * This should be called by an admin function or batch job
 */
export const cleanupTemporaryFiles = async (): Promise<void> => {
  // This would be implemented in an admin function
  console.log('Cleanup of temporary files should be implemented in an admin function');
};

export default { uploadInvoicePDF, blobToFile, generateTestInvoiceId };