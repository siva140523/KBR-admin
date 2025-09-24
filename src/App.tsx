import { useState, useEffect } from 'react';
import { BottomNavigation } from './components/BottomNavigation';
import { HomePage } from './components/HomePage';
import { DoctorsPage } from './components/DoctorsPage';
import { EnhancedAppointmentsPage } from './components/EnhancedAppointmentsPage';
import { EnhancedAlertsPage } from './components/EnhancedAlertsPage';
import { LoginScreen } from './components/LoginScreen';
import { ProtectedRoute } from './components/ProtectedRoute';
import { toast, Toaster } from 'sonner@2.0.3';
import { FirebaseService } from './services/firebase';
import { AuthProvider } from './contexts/AuthContext';

interface Doctor {
  id: string;
  name: string;
  specialization: string;
  consultationFee: number;
  contact?: string;
}

interface Alert {
  id: string;
  title: string;
  description: string;
  time: string;
  type: 'info' | 'warning' | 'success' | 'urgent';
}

interface Appointment {
  id: string;
  patientName: string;
  age: number;
  gender: 'Male' | 'Female' | 'Other';
  contactNumber: string;
  department: string;
  doctorId: string;
  doctorName: string;
  appointmentDate: string;
  appointmentTime: string;
  status: 'Upcoming' | 'Completed' | 'Cancelled' | 'No-show';
  createdAt: string;
}

function MainApp() {
  const [activeTab, setActiveTab] = useState('home');
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [isDoctorsLoading, setIsDoctorsLoading] = useState(true);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [isAppointmentsLoading, setIsAppointmentsLoading] = useState(true);

  const [alerts, setAlerts] = useState<Alert[]>([
    {
      id: '1',
      title: 'New Appointment Request',
      description: 'Patient John Doe has requested an appointment with Dr. Sarah Johnson for tomorrow.',
      time: '2 minutes ago',
      type: 'info'
    },
    {
      id: '2',
      title: 'System Maintenance',
      description: 'Scheduled maintenance will occur tonight from 2 AM to 4 AM. Some features may be temporarily unavailable.',
      time: '1 hour ago',
      type: 'warning'
    },
    {
      id: '3',
      title: 'Payment Received',
      description: 'Payment of $150 has been received from patient Mary Smith for consultation with Dr. Johnson.',
      time: '3 hours ago',
      type: 'success'
    },
    {
      id: '4',
      title: 'Urgent: Doctor Availability',
      description: 'Dr. Michael Chen has called in sick. Please reschedule his appointments for today.',
      time: '5 hours ago',
      type: 'urgent'
    }
  ]);

  const [appointmentCount, setAppointmentCount] = useState(0);

  // Load doctors and appointments from Firebase on component mount
  useEffect(() => {
    const loadData = async () => {
      try {
        // Load doctors
        setIsDoctorsLoading(true);
        const doctorsData = await FirebaseService.getDoctors();
        setDoctors(doctorsData);
        
        // Load appointments
        setIsAppointmentsLoading(true);
        const appointmentsData = await FirebaseService.getAppointments();
        setAppointments(appointmentsData);
        setAppointmentCount(appointmentsData.length);
      } catch (error) {
        console.error('Error loading data:', error);
        toast.error('Failed to load data from Firebase');
      } finally {
        setIsDoctorsLoading(false);
        setIsAppointmentsLoading(false);
      }
    };

    loadData();
  }, []);

  const stats = {
    totalDoctors: doctors.length,
    totalAppointments: appointmentCount,
    pendingAlerts: alerts.filter(alert => alert.type === 'urgent' || alert.type === 'warning').length
  };

  const handleAddDoctor = (newDoctor: Doctor) => {
    // Add the new doctor to the local state (it's already been saved to Firebase)
    setDoctors(prevDoctors => [newDoctor, ...prevDoctors]);
    
    // Add success alert
    const newAlert: Alert = {
      id: Date.now().toString(),
      title: 'Doctor Added to Firebase',
      description: `Dr. ${newDoctor.name} has been successfully added to the system as a ${newDoctor.specialization} and saved to Firebase.`,
      time: 'Just now',
      type: 'success'
    };
    setAlerts([newAlert, ...alerts]);
    
    toast.success(`Dr. ${newDoctor.name} has been added to Firebase successfully!`);
  };

  const handleBookAppointment = (doctorId: string) => {
    const doctor = doctors.find(d => d.id === doctorId);
    if (doctor) {
      setAppointmentCount(prev => prev + 1);
      
      // Add success alert
      const newAlert: Alert = {
        id: Date.now().toString(),
        title: 'Appointment Booked Successfully',
        description: `New appointment has been booked with Dr. ${doctor.name} (${doctor.specialization}) and saved to Firebase.`,
        time: 'Just now',
        type: 'success'
      };
      setAlerts([newAlert, ...alerts]);
    }
  };

  const renderCurrentPage = () => {
    switch (activeTab) {
      case 'home':
        return <HomePage onNavigate={setActiveTab} stats={stats} />;
      case 'doctors':
        return <DoctorsPage doctors={doctors} onAddDoctor={handleAddDoctor} isLoading={isDoctorsLoading} />;
      case 'appointments':
        return <EnhancedAppointmentsPage doctors={doctors} onBookAppointment={handleBookAppointment} />;
      case 'alerts':
        return <EnhancedAlertsPage alerts={alerts} />;
      default:
        return <HomePage onNavigate={setActiveTab} stats={stats} />;
    }
  };

  return (
      <div className="min-h-screen bg-gray-50 max-w-md mx-auto relative">
        <ProtectedRoute
          fallback={
            <LoginScreen 
              onLoginSuccess={() => {
                // Redirect to admin dashboard after successful login
                setActiveTab('home');
              }} 
            />
          }
        >
          {/* Status Bar Simulation */}
          <div className="bg-white border-b border-gray-200 px-4 py-2 flex justify-between items-center text-sm">
            <span className="font-medium">9:41</span>
            <div className="flex items-center space-x-1">
              <div className="w-4 h-2 bg-black rounded-sm"></div>
              <div className="text-xs">100%</div>
            </div>
          </div>

          {/* Main Content */}
          <div className="flex flex-col h-[calc(100vh-44px)]">
            {renderCurrentPage()}
          </div>

          {/* Bottom Navigation */}
          <BottomNavigation activeTab={activeTab} onTabChange={setActiveTab} />
        </ProtectedRoute>
        
        {/* Toast Notifications */}
        <Toaster position="top-center" />
      </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <MainApp />
    </AuthProvider>
  );
}