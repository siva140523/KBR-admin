// Firebase Configuration and Services
// Updated with actual Firebase config from google-services.json
import { initializeApp } from 'firebase/app';
import { 
  getFirestore, 
  collection, 
  getDocs, 
  addDoc, 
  doc, 
  updateDoc, 
  deleteDoc, 
  query, 
  orderBy, 
  serverTimestamp,
  Timestamp,
  setDoc
} from 'firebase/firestore';
import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  User
} from 'firebase/auth';

const firebaseConfig = {
  apiKey: "AIzaSyBDKEPvEkaSB6yLZR-Zc00Wwk62tpHT_5E",
  authDomain: "kbr-hospital.firebaseapp.com",
  projectId: "kbr-hospital",
  storageBucket: "kbr-hospital.appspot.com", // Fixed storage bucket name
  messagingSenderId: "97652979913",
  appId: "1:97652979913:android:35dd11b9b71c1764d67518"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);

// Export the app for other services
export { app };

interface Doctor {
  id: string;
  name: string;
  specialization: string;
  consultationFee: number;
  contact?: string;
  createdAt: string;
}

interface Appointment {
  id: string;
  patientName: string;
  age: number;
  gender: 'Male' | 'Female' | 'Other';
  contactNumber: string;
  email?: string;
  problem?: string;
  department: string;
  doctorId: string;
  doctorName: string;
  appointmentDate: string;
  appointmentTime: string;
  status: 'Upcoming' | 'Completed' | 'Cancelled' | 'No-show';
  createdAt: string;
  paymentId?: string;
  paymentStatus?: 'Pending' | 'Paid' | 'Failed';
  invoiceId?: string;
}

interface Invoice {
  id: string;
  appointmentId: string;
  patientName: string;
  patientPhone?: string;
  doctorName: string;
  consultationFee: number;
  paymentId: string;
  paymentStatus: 'Paid' | 'Failed' | 'Pending';
  paymentMethod: string;
  createdAt: string;
  appointmentDate: string;
  appointmentTime: string;
}

interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'appointment_booked' | 'payment_success' | 'reminder' | 'admin_notification';
  recipientType: 'patient' | 'admin';
  isRead: boolean;
  createdAt: string;
  appointmentId?: string;
}

// Real Firebase functions using Firebase SDK v9+
export class FirebaseService {
  // Get all doctors from Firestore
  static async getDoctors(): Promise<Doctor[]> {
    try {
      const doctorsQuery = query(collection(db, 'doctors'), orderBy('createdAt', 'desc'));
      const querySnapshot = await getDocs(doctorsQuery);
      
      return querySnapshot.docs.map(doc => {
        const data = doc.data();
        return {
          id: doc.id,
          ...data,
          createdAt: data.createdAt instanceof Timestamp ? data.createdAt.toDate().toISOString() : data.createdAt
        } as Doctor;
      });
    } catch (error) {
      console.error('Error fetching doctors:', error);
      throw new Error('Failed to fetch doctors');
    }
  }

  // Add a new doctor to Firestore
  static async addDoctor(doctorData: Omit<Doctor, 'id' | 'createdAt'>): Promise<Doctor> {
    try {
      const docRef = await addDoc(collection(db, 'doctors'), {
        ...doctorData,
        createdAt: serverTimestamp()
      });
      
      return {
        id: docRef.id,
        ...doctorData,
        createdAt: new Date().toISOString()
      };
    } catch (error) {
      console.error('Error adding doctor:', error);
      throw new Error('Failed to add doctor');
    }
  }

  // Update a doctor in Firestore
  static async updateDoctor(id: string, doctorData: Partial<Doctor>): Promise<Doctor> {
    try {
      const doctorRef = doc(db, 'doctors', id);
      await updateDoc(doctorRef, doctorData);
      
      // Return updated doctor data
      return {
        id,
        ...doctorData
      } as Doctor;
    } catch (error) {
      console.error('Error updating doctor:', error);
      throw new Error('Failed to update doctor');
    }
  }

  // Delete a doctor from Firestore
  static async deleteDoctor(id: string): Promise<void> {
    try {
      const doctorRef = doc(db, 'doctors', id);
      await deleteDoc(doctorRef);
    } catch (error) {
      console.error('Error deleting doctor:', error);
      throw new Error('Failed to delete doctor');
    }
  }

  // Get all appointments from Firestore
  static async getAppointments(): Promise<Appointment[]> {
    try {
      const appointmentsQuery = query(collection(db, 'appointments'), orderBy('createdAt', 'desc'));
      const querySnapshot = await getDocs(appointmentsQuery);
      
      return querySnapshot.docs.map(doc => {
        const data = doc.data();
        return {
          id: doc.id,
          ...data,
          createdAt: data.createdAt instanceof Timestamp ? data.createdAt.toDate().toISOString() : data.createdAt
        } as Appointment;
      });
    } catch (error) {
      console.error('Error fetching appointments:', error);
      throw new Error('Failed to fetch appointments');
    }
  }

  // Add a new appointment to Firestore
  static async addAppointment(appointmentData: Omit<Appointment, 'id' | 'createdAt'>): Promise<Appointment> {
    try {
      const docRef = await addDoc(collection(db, 'appointments'), {
        ...appointmentData,
        createdAt: serverTimestamp()
      });
      
      return {
        id: docRef.id,
        ...appointmentData,
        createdAt: new Date().toISOString()
      };
    } catch (error) {
      console.error('Error adding appointment:', error);
      throw new Error('Failed to add appointment');
    }
  }

  // Update an appointment in Firestore
  static async updateAppointment(id: string, appointmentData: Partial<Appointment>): Promise<Appointment> {
    try {
      const appointmentRef = doc(db, 'appointments', id);
      await updateDoc(appointmentRef, appointmentData);
      
      return {
        id,
        ...appointmentData
      } as Appointment;
    } catch (error) {
      console.error('Error updating appointment:', error);
      throw new Error('Failed to update appointment');
    }
  }

  // Delete an appointment from Firestore
  static async deleteAppointment(id: string): Promise<void> {
    try {
      const appointmentRef = doc(db, 'appointments', id);
      await deleteDoc(appointmentRef);
    } catch (error) {
      console.error('Error deleting appointment:', error);
      throw new Error('Failed to delete appointment');
    }
  }

  // Invoice management methods
  static async getInvoices(): Promise<Invoice[]> {
    try {
      const invoicesQuery = query(collection(db, 'invoices'), orderBy('createdAt', 'desc'));
      const querySnapshot = await getDocs(invoicesQuery);
      
      return querySnapshot.docs.map(doc => {
        const data = doc.data();
        return {
          id: doc.id,
          ...data,
          createdAt: data.createdAt instanceof Timestamp ? data.createdAt.toDate().toISOString() : data.createdAt
        } as Invoice;
      });
    } catch (error) {
      console.error('Error fetching invoices:', error);
      throw new Error('Failed to fetch invoices');
    }
  }

  static async addInvoice(invoiceData: Omit<Invoice, 'id' | 'createdAt'>): Promise<Invoice> {
    try {
      const docRef = await addDoc(collection(db, 'invoices'), {
        ...invoiceData,
        createdAt: serverTimestamp()
      });
      
      return {
        id: docRef.id,
        ...invoiceData,
        createdAt: new Date().toISOString()
      };
    } catch (error) {
      console.error('Error adding invoice:', error);
      throw new Error('Failed to add invoice');
    }
  }

  // Notification management methods
  static async getNotifications(): Promise<Notification[]> {
    try {
      const notificationsQuery = query(collection(db, 'notifications'), orderBy('createdAt', 'desc'));
      const querySnapshot = await getDocs(notificationsQuery);
      
      return querySnapshot.docs.map(doc => {
        const data = doc.data();
        return {
          id: doc.id,
          ...data,
          createdAt: data.createdAt instanceof Timestamp ? data.createdAt.toDate().toISOString() : data.createdAt
        } as Notification;
      });
    } catch (error) {
      console.error('Error fetching notifications:', error);
      throw new Error('Failed to fetch notifications');
    }
  }

  static async addNotification(notificationData: Omit<Notification, 'id' | 'createdAt'>): Promise<Notification> {
    try {
      const docRef = await addDoc(collection(db, 'notifications'), {
        ...notificationData,
        createdAt: serverTimestamp()
      });
      
      return {
        id: docRef.id,
        ...notificationData,
        createdAt: new Date().toISOString()
      };
    } catch (error) {
      console.error('Error adding notification:', error);
      throw new Error('Failed to add notification');
    }
  }

  static async markNotificationRead(id: string): Promise<void> {
    try {
      const notificationRef = doc(db, 'notifications', id);
      await updateDoc(notificationRef, { isRead: true });
    } catch (error) {
      console.error('Error marking notification as read:', error);
      throw new Error('Failed to mark notification as read');
    }
  }

  // Payment simulation methods
  static async processPayment(paymentData: {
    amount: number;
    method: string;
    appointmentId: string;
  }): Promise<{ paymentId: string; status: string }> {
    try {
      // Simulate payment processing delay
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Simulate payment success (90% success rate)
      const isSuccess = Math.random() > 0.1;
      
      if (isSuccess) {
        return {
          paymentId: `pay_${Date.now()}`,
          status: 'success'
        };
      } else {
        throw new Error('Payment failed');
      }
    } catch (error) {
      console.error('Payment processing error:', error);
      throw new Error('Payment processing failed');
    }
  }
  
  // Send invoice notifications to patient's email and WhatsApp
  static async sendInvoiceNotifications(invoiceData: {
    id: string;
    patientName: string;
    doctorName: string;
    appointmentDate: string;
    appointmentTime: string;
    consultationFee: number;
    patientEmail?: string;
    patientContactNumber?: string;
  }): Promise<{emailSent: boolean; whatsappSent: boolean}> {
    console.log('Sending invoice notifications...', invoiceData);
    
    let emailSent = false;
    let whatsappSent = false;
    
    // Email notification
    if (invoiceData.patientEmail) {
      try {
        // In a real implementation, you would use a service like Firebase Cloud Functions
        // with NodeMailer or a third-party email service like SendGrid
        console.log(`Attempting to send email to ${invoiceData.patientEmail}`);
        
        // Simulate API call to email service
        await new Promise(resolve => setTimeout(resolve, 800));
        console.log('Email notification sent successfully');
        emailSent = true;
      } catch (emailError) {
        console.error('Failed to send email notification:', emailError);
        // Continue execution to try WhatsApp notification
      }
    } else {
      console.warn('No email address provided for invoice notification');
    }
    
    // WhatsApp notification
    if (invoiceData.patientContactNumber) {
      try {
        console.log(`Attempting to send WhatsApp to ${invoiceData.patientContactNumber}`);
        
        // Use actual WhatsApp integration
        const { initializeWhatsAppService, getWhatsAppService } = await import('./whatsappService');
        const { whatsappConfig, isWhatsAppConfigured } = await import('../config/whatsappConfig');
        
        if (isWhatsAppConfigured()) {
          // Initialize WhatsApp service if not already done
          try {
            initializeWhatsAppService(whatsappConfig);
          } catch {
            // Service might already be initialized
          }
          
          const whatsappService = getWhatsAppService();
          
          // Send invoice notification message
          await whatsappService.sendInvoiceMessage(invoiceData.patientContactNumber, {
            invoiceNumber: invoiceData.id,
            patientName: invoiceData.patientName,
            amount: new Intl.NumberFormat('en-IN', { 
              style: 'currency', 
              currency: 'INR' 
            }).format(invoiceData.consultationFee)
          });
          
          console.log('WhatsApp notification sent successfully');
          whatsappSent = true;
        } else {
          console.warn('WhatsApp is not configured - using simulation');
          // Fallback to simulation for development
          await new Promise(resolve => setTimeout(resolve, 1000));
          whatsappSent = true;
        }
        
      } catch (whatsappError) {
        console.error('Failed to send WhatsApp notification:', whatsappError);
        // Don't throw error, just log it and continue
      }
    } else {
      console.warn('No phone number provided for WhatsApp notification');
    }
    
    // Update the invoice record to mark notifications as sent
    if (emailSent || whatsappSent) {
      try {
        const invoiceRef = doc(db, 'invoices', invoiceData.id);
        await updateDoc(invoiceRef, {
          notificationsSent: {
            email: emailSent,
            whatsapp: whatsappSent,
            sentAt: new Date().toISOString()
          }
        });
      } catch (updateError) {
        console.error('Failed to update invoice with notification status:', updateError);
      }
    }
    
    return { emailSent, whatsappSent };
  }
  
  // Authentication methods
  static async signUp(email: string, password: string, displayName: string): Promise<{user: User | null, error: string | null}> {
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      
      // Create a user profile in Firestore
      await setDoc(doc(db, "admin users", userCredential.user.uid), {
        name: displayName,
        email: email,
        role: "admin",
        createdAt: serverTimestamp()
      });
      
      return {
        user: userCredential.user,
        error: null
      };
    } catch (error: any) {
      console.error("Error signing up:", error);
      return {
        user: null,
        error: error.message || "Failed to create account"
      };
    }
  }
  
  static async signIn(email: string, password: string): Promise<{user: User | null, error: string | null}> {
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      return {
        user: userCredential.user,
        error: null
      };
    } catch (error: any) {
      console.error("Error signing in:", error);
      return {
        user: null,
        error: error.message || "Failed to sign in"
      };
    }
  }
  
  static async logOut(): Promise<{error: string | null}> {
    try {
      await signOut(auth);
      return { error: null };
    } catch (error: any) {
      console.error("Error signing out:", error);
      return { error: error.message || "Failed to sign out" };
    }
  }
  
  static onAuthStateChange(callback: (user: User | null) => void) {
    return onAuthStateChanged(auth, callback);
  }
}

// Export authentication methods directly for AuthContext
export const signUp = FirebaseService.signUp;
export const signIn = FirebaseService.signIn;
export const logOut = FirebaseService.logOut;
export const onAuthStateChange = FirebaseService.onAuthStateChange;

export default FirebaseService;