// Script to populate Firebase with initial data
import { FirebaseService } from '../services/firebase';

// Sample doctors data
const sampleDoctors = [
  {
    name: 'Dr. Rajesh Kumar',
    specialization: 'Cardiologist',
    consultationFee: 800,
    contact: '+91 98765 43210'
  },
  {
    name: 'Dr. Priya Sharma',
    specialization: 'Dermatologist',
    consultationFee: 600,
    contact: '+91 98765 43211'
  },
  {
    name: 'Dr. Amit Patel',
    specialization: 'Pediatrician',
    consultationFee: 500,
    contact: '+91 98765 43212'
  },
  {
    name: 'Dr. Sunita Rao',
    specialization: 'Gynecologist',
    consultationFee: 700,
    contact: '+91 98765 43213'
  },
  {
    name: 'Dr. Vikram Singh',
    specialization: 'Orthopedic',
    consultationFee: 900,
    contact: '+91 98765 43214'
  }
];

// Sample appointments data
const sampleAppointments = [
  {
    patientName: 'Arjun Mehta',
    age: 35,
    gender: 'Male' as const,
    contactNumber: '+91 90123 45678',
    department: 'Cardiology',
    doctorId: '', // Will be set after doctors are created
    doctorName: 'Dr. Rajesh Kumar',
    appointmentDate: '2024-09-25',
    appointmentTime: '10:00 AM',
    status: 'Upcoming' as const,
    email: 'arjun.mehta@email.com',
    problem: 'Chest pain and irregular heartbeat'
  },
  {
    patientName: 'Kavya Reddy',
    age: 28,
    gender: 'Female' as const,
    contactNumber: '+91 90123 45679',
    department: 'Dermatology',
    doctorId: '', // Will be set after doctors are created
    doctorName: 'Dr. Priya Sharma',
    appointmentDate: '2024-09-24',
    appointmentTime: '2:30 PM',
    status: 'Completed' as const,
    email: 'kavya.reddy@email.com',
    problem: 'Skin rash and allergic reaction'
  },
  {
    patientName: 'Ravi Gupta',
    age: 45,
    gender: 'Male' as const,
    contactNumber: '+91 90123 45680',
    department: 'Pediatrics',
    doctorId: '', // Will be set after doctors are created
    doctorName: 'Dr. Amit Patel',
    appointmentDate: '2024-09-26',
    appointmentTime: '11:15 AM',
    status: 'Upcoming' as const,
    email: 'ravi.gupta@email.com',
    problem: 'Child vaccination and health checkup'
  }
];

// Sample notifications
const sampleNotifications = [
  {
    title: 'New Appointment Request',
    message: 'Patient Arjun Mehta has requested an appointment with Dr. Rajesh Kumar for tomorrow.',
    type: 'appointment_booked' as const,
    recipientType: 'admin' as const,
    isRead: false
  },
  {
    title: 'Payment Received',
    message: 'Payment of ₹600 has been received from patient Kavya Reddy for consultation with Dr. Priya Sharma.',
    type: 'payment_success' as const,
    recipientType: 'admin' as const,
    isRead: false
  },
  {
    title: 'Appointment Reminder',
    message: 'Your appointment with Dr. Rajesh Kumar is scheduled for tomorrow at 10:00 AM',
    type: 'reminder' as const,
    recipientType: 'patient' as const,
    isRead: false
  }
];

export async function populateFirebaseData() {
  try {
    console.log('Starting Firebase data population...');

    // Add doctors first
    console.log('Adding doctors...');
    const addedDoctors = [];
    for (const doctor of sampleDoctors) {
      const addedDoctor = await FirebaseService.addDoctor(doctor);
      addedDoctors.push(addedDoctor);
      console.log(`Added doctor: ${addedDoctor.name}`);
    }

    // Update appointments with correct doctor IDs
    console.log('Adding appointments...');
    for (let i = 0; i < sampleAppointments.length && i < addedDoctors.length; i++) {
      const appointment = {
        ...sampleAppointments[i],
        doctorId: addedDoctors[i].id,
        doctorName: addedDoctors[i].name
      };
      
      const addedAppointment = await FirebaseService.addAppointment(appointment);
      console.log(`Added appointment for: ${addedAppointment.patientName}`);
    }

    // Add notifications
    console.log('Adding notifications...');
    for (const notification of sampleNotifications) {
      await FirebaseService.addNotification(notification);
      console.log(`Added notification: ${notification.title}`);
    }

    console.log('Firebase data population completed successfully!');
    
    // Return summary
    return {
      doctors: addedDoctors.length,
      appointments: sampleAppointments.length,
      notifications: sampleNotifications.length
    };

  } catch (error) {
    console.error('Error populating Firebase data:', error);
    throw error;
  }
}

// Run the population script if this file is executed directly
if (typeof window === 'undefined') {
  populateFirebaseData()
    .then((summary) => {
      console.log('Population Summary:', summary);
      process.exit(0);
    })
    .catch((error) => {
      console.error('Population failed:', error);
      process.exit(1);
    });
}