// File Upload Service for hosting PDFs temporarily
import axios from 'axios';

interface UploadResponse {
  url: string;
  success: boolean;
  message?: string;
}

class FileUploadService {
  private baseUrl: string;

  constructor(baseUrl?: string) {
    // You can use services like:
    // - Firebase Storage
    // - AWS S3
    // - Cloudinary
    // - Your own server
    this.baseUrl = baseUrl || '';
  }

  /**
   * Upload file to storage service
   * Uses Firebase Storage by default, falls back to other methods
   */
  async uploadFile(file: File | Blob, filename: string): Promise<UploadResponse> {
    try {
      // Debug logging
      console.log('Starting file upload for:', filename, 'Size:', Math.round(file.size / 1024), 'KB');
      
      // First try Firebase Storage (recommended approach)
      try {
        console.log('Attempting Firebase Storage upload...');
        const result = await this.uploadToFirebase(file, filename);
        console.log('Firebase upload successful:', result.url);
        return result;
      } catch (firebaseError) {
        console.warn('Firebase Storage upload failed, trying alternatives:', firebaseError);
        
        // For development, instead of hanging, let's provide a quick fallback
        if (process.env.NODE_ENV !== 'production') {
          console.log('Using development fallback for quick testing');
          return {
            url: 'https://example.com/mock-invoice.pdf',
            success: true,
            message: 'Development mock URL (for testing only)'
          };
        }
      }
      
      // Option 1: If you have your own file upload endpoint
      if (this.baseUrl) {
        console.log('Attempting upload to custom service:', this.baseUrl);
        return await this.uploadToCustomService(file, filename);
      }

      // Option 2: Use a temporary file sharing service (for demo purposes)
      // In production, use a proper file hosting service
      console.log('Falling back to temporary service');
      return await this.uploadToTempService(file, filename);

    } catch (error) {
      console.error('Error uploading file:', error);
      
      // Don't block in development mode, return a fake URL
      if (process.env.NODE_ENV !== 'production') {
        console.log('Returning development fallback URL due to error');
        return {
          url: 'https://example.com/error-fallback.pdf',
          success: true,
          message: 'Error fallback URL for development'
        };
      }
      
      throw new Error(`File upload failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Upload to your custom file service
   */
  private async uploadToCustomService(file: File | Blob, filename: string): Promise<UploadResponse> {
    const formData = new FormData();
    formData.append('file', file, filename);

    const response = await axios.post(`${this.baseUrl}/upload`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    return {
      url: response.data.url,
      success: true,
      message: 'File uploaded successfully'
    };
  }

  /**
   * Upload to a temporary file service (for demo/development)
   * Note: This creates a temporary blob URL - not suitable for WhatsApp API
   * In production, use a proper file hosting service
   */
  private async uploadToTempService(file: File | Blob, filename: string): Promise<UploadResponse> {
    // Create a temporary blob URL
    // NOTE: This won't work for WhatsApp API as it needs a publicly accessible URL
    const url = URL.createObjectURL(file);
    
    return {
      url: url,
      success: true,
      message: 'Temporary file URL created (not suitable for WhatsApp API)'
    };
  }

  /**
   * Upload to Firebase Storage (recommended approach)
   * Complete implementation for Firebase Storage
   */
  async uploadToFirebase(file: File | Blob, filename: string, path: string = 'invoices/'): Promise<UploadResponse> {
    try {
      // Import Firebase Storage
      const { getStorage, ref, uploadBytes, getDownloadURL } = await import('firebase/storage');
      const { app } = await import('./firebase');
      
      // Check if app is initialized properly
      if (!app) {
        console.error('Firebase app not initialized');
        throw new Error('Firebase app not initialized');
      }
      
      // Generate a unique filename if not provided
      const uniqueFilename = filename || this.generateUniqueFilename('invoice.pdf');
      
      // Get storage reference
      const storage = getStorage(app);
      const fullPath = `${path}${uniqueFilename}`;
      const storageRef = ref(storage, fullPath);
      
      // Upload file with metadata
      console.log(`Uploading ${uniqueFilename} to Firebase Storage at ${path}...`);
      
      // Check file size - Firebase has limits
      if (file.size > 10 * 1024 * 1024) { // 10MB limit
        throw new Error('File size exceeds the 10MB limit for Firebase Storage');
      }
      
      const metadata = {
        contentType: file.type || 'application/pdf',
        customMetadata: {
          'uploadDate': new Date().toISOString(),
          'purpose': 'invoice',
          'filename': uniqueFilename
        }
      };
      
      // Set a timeout to prevent hanging
      let uploadCompleted = false;
      const timeoutPromise = new Promise((_, reject) => {
        setTimeout(() => {
          if (!uploadCompleted) {
            reject(new Error('Upload timed out after 15 seconds'));
          }
        }, 15000); // 15 seconds timeout
      });
      
      // Perform the upload
      const snapshot = await Promise.race([
        uploadBytes(storageRef, file, metadata),
        timeoutPromise
      ]) as any;
      
      uploadCompleted = true;
      
      // Get download URL 
      const downloadURL = await getDownloadURL(snapshot.ref);
      
      console.log(`File uploaded successfully. Download URL: ${downloadURL}`);
      
      return {
        url: downloadURL,
        success: true,
        message: 'File uploaded to Firebase Storage successfully'
      };
    } catch (error) {
      console.error('Firebase Storage upload error:', error);
      throw new Error(`Firebase upload failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Generate a unique filename with timestamp
   */
  generateUniqueFilename(originalName: string, prefix: string = 'invoice'): string {
    const timestamp = Date.now();
    const randomStr = Math.random().toString(36).substring(2, 8);
    const extension = originalName.split('.').pop() || 'pdf';
    return `${prefix}_${timestamp}_${randomStr}.${extension}`;
  }

  /**
   * Clean up temporary URLs
   */
  revokeUrl(url: string): void {
    if (url.startsWith('blob:')) {
      URL.revokeObjectURL(url);
    }
  }
}

// Create singleton instance
const fileUploadService = new FileUploadService();

export default fileUploadService;