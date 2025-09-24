import { useState, useEffect } from 'react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { 
  Plus, 
  User, 
  Calendar as CalendarIcon, 
  Clock, 
  Eye, 
  Filter, 
  Loader2,
  Phone,
  UserCheck,
  Activity,
  CreditCard,
  Settings,
  FileText
} from 'lucide-react';
import { BookingForm } from './BookingForm';
import { PaymentScreen } from './PaymentScreen';
import { PaymentSuccessScreen } from './PaymentSuccessScreen';
import { AdminDashboard } from './AdminDashboard';
import { FirebaseService } from '../services/firebase';
import { toast } from 'sonner@2.0.3';

interface Doctor {
  id: string;
  name: string;
  specialization: string;
  consultationFee: number;
  contact?: string;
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

interface EnhancedAppointmentsPageProps {
  doctors: Doctor[];
  onBookAppointment: (doctorId: string) => void;
}

type FilterOption = 'All' | 'Today' | 'Tomorrow' | 'This Week' | 'Last Week' | 'Last 6 Months';
type BookingStep = 'list' | 'doctor-select' | 'booking-form' | 'payment' | 'success' | 'admin';

export function EnhancedAppointmentsPage({ doctors, onBookAppointment }: EnhancedAppointmentsPageProps) {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState<FilterOption>('All');
  const [bookingStep, setBookingStep] = useState<BookingStep>('list');
  const [selectedDoctor, setSelectedDoctor] = useState<Doctor | null>(null);
  const [appointmentData, setAppointmentData] = useState<any>(null);
  const [paymentId, setPaymentId] = useState<string>('');

  // Load appointments from Firebase
  useEffect(() => {
    const loadAppointments = async () => {
      try {
        setIsLoading(true);
        const appointmentsData = await FirebaseService.getAppointments();
        setAppointments(appointmentsData);
      } catch (error) {
        console.error('Error loading appointments:', error);
        toast.error('Failed to load appointments from Firebase');
      } finally {
        setIsLoading(false);
      }
    };

    loadAppointments();
  }, []);

  // Filter appointments based on selected filter
  const filteredAppointments = appointments.filter(appointment => {
    const appointmentDate = new Date(appointment.appointmentDate);
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    switch (filter) {
      case 'Today':
        return appointmentDate.toDateString() === today.toDateString();
      case 'Tomorrow':
        return appointmentDate.toDateString() === tomorrow.toDateString();
      case 'This Week':
        const startOfWeek = new Date(today);
        startOfWeek.setDate(today.getDate() - today.getDay());
        const endOfWeek = new Date(startOfWeek);
        endOfWeek.setDate(startOfWeek.getDate() + 6);
        return appointmentDate >= startOfWeek && appointmentDate <= endOfWeek;
      case 'Last Week':
        const lastWeekStart = new Date(today);
        lastWeekStart.setDate(today.getDate() - today.getDay() - 7);
        const lastWeekEnd = new Date(lastWeekStart);
        lastWeekEnd.setDate(lastWeekStart.getDate() + 6);
        return appointmentDate >= lastWeekStart && appointmentDate <= lastWeekEnd;
      case 'Last 6 Months':
        const sixMonthsAgo = new Date(today);
        sixMonthsAgo.setMonth(today.getMonth() - 6);
        return appointmentDate >= sixMonthsAgo && appointmentDate <= today;
      default:
        return true;
    }
  });

  // Calculate stats
  const totalAppointments = appointments.length;
  const upcomingAppointments = appointments.filter(apt => apt.status === 'Upcoming').length;
  const completedAppointments = appointments.filter(apt => apt.status === 'Completed').length;
  const todayAppointments = appointments.filter(apt => {
    const today = new Date().toDateString();
    return new Date(apt.appointmentDate).toDateString() === today;
  }).length;

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'Upcoming':
        return <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-100">Upcoming</Badge>;
      case 'Completed':
        return <Badge className="bg-green-100 text-green-800 hover:bg-green-100">Completed</Badge>;
      case 'Cancelled':
        return <Badge className="bg-red-100 text-red-800 hover:bg-red-100">Cancelled</Badge>;
      case 'No-show':
        return <Badge className="bg-gray-100 text-gray-800 hover:bg-gray-100">No-show</Badge>;
      default:
        return <Badge>{status}</Badge>;
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR'
    }).format(amount);
  };

  const handleDoctorSelect = (doctor: Doctor) => {
    setSelectedDoctor(doctor);
    setBookingStep('booking-form');
  };

  const handleProceedToPayment = (data: any) => {
    // Ensure contact details are available for invoice notifications
    const enhancedData = {
      ...data,
      email: data.email || '',
      contactNumber: data.contactNumber || ''
    };
    setAppointmentData(enhancedData);
    setBookingStep('payment');
  };

  const handlePaymentSuccess = async (paymentIdReceived: string) => {
    try {
      setPaymentId(paymentIdReceived);
      
      // Save appointment to Firebase
      const newAppointment = await FirebaseService.addAppointment({
        patientName: appointmentData.patientName,
        age: appointmentData.age,
        gender: appointmentData.gender,
        contactNumber: appointmentData.contactNumber,
        email: appointmentData.email,
        problem: appointmentData.problem,
        department: appointmentData.department,
        doctorId: appointmentData.doctorId,
        doctorName: appointmentData.doctorName,
        appointmentDate: appointmentData.appointmentDate,
        appointmentTime: appointmentData.appointmentTime,
        status: 'Upcoming',
        paymentId: paymentIdReceived,
        paymentStatus: 'Paid'
      });

      setAppointments(prev => [newAppointment, ...prev]);
      onBookAppointment(appointmentData.doctorId);
      
      // Add reminder notification for 24 hours before appointment
      await FirebaseService.addNotification({
        title: 'Appointment Reminder',
        message: `Reminder: You have an appointment with ${appointmentData.doctorName} tomorrow at ${appointmentData.appointmentTime}`,
        type: 'reminder',
        recipientType: 'patient',
        isRead: false,
        appointmentId: newAppointment.id
      });

      setBookingStep('success');
    } catch (error) {
      console.error('Error saving appointment:', error);
      toast.error('Failed to save appointment details');
    }
  };

  const handleBackToList = () => {
    setBookingStep('list');
    setSelectedDoctor(null);
    setAppointmentData(null);
    setPaymentId('');
  };

  const handleViewAdmin = () => {
    setBookingStep('admin');
  };

  // Render different steps
  if (bookingStep === 'doctor-select') {
    return (
      <div className="flex flex-col h-full bg-gray-50">
        <div className="bg-white border-b border-gray-200 px-4 py-4">
          <h1 className="text-lg font-medium">Select Doctor</h1>
        </div>
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {doctors.map(doctor => (
            <Card key={doctor.id} className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="bg-blue-100 p-3 rounded-full">
                    <User className="h-6 w-6 text-blue-600" />
                  </div>
                  <div>
                    <h3 className="font-medium">{doctor.name}</h3>
                    <p className="text-gray-600">{doctor.specialization}</p>
                    <p className="text-green-600 font-medium">{formatCurrency(doctor.consultationFee)}</p>
                  </div>
                </div>
                <Button onClick={() => handleDoctorSelect(doctor)}>
                  Select
                </Button>
              </div>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (bookingStep === 'booking-form' && selectedDoctor) {
    return (
      <BookingForm
        doctor={selectedDoctor}
        onBack={() => setBookingStep('doctor-select')}
        onProceedToPayment={handleProceedToPayment}
      />
    );
  }

  if (bookingStep === 'payment' && appointmentData) {
    return (
      <PaymentScreen
        appointmentData={appointmentData}
        onPaymentSuccess={handlePaymentSuccess}
        onBack={() => setBookingStep('booking-form')}
      />
    );
  }

  if (bookingStep === 'success' && appointmentData && paymentId) {
    return (
      <PaymentSuccessScreen
        appointmentData={appointmentData}
        paymentId={paymentId}
        onDone={handleBackToList}
      />
    );
  }

  if (bookingStep === 'admin') {
    return (
      <AdminDashboard onBack={handleBackToList} />
    );
  }

  // Main appointments list view
  return (
    <div className="flex-1 p-4 pb-20 bg-gray-50">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <h1 className="text-2xl font-bold text-gray-900">Appointment Management</h1>
          <div className="flex space-x-2">
            <Button 
              variant="outline"
              onClick={handleViewAdmin}
              className="p-2"
            >
              <Settings className="w-4 h-4" />
            </Button>
            <Button 
              className="bg-[#2563EB] hover:bg-blue-700"
              onClick={() => setBookingStep('doctor-select')}
            >
              <Plus className="w-4 h-4 mr-2" />
              Book Appointment
            </Button>
          </div>
        </div>
        <p className="text-gray-600">Manage patient appointments and scheduling</p>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <Card className="p-4">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-blue-100 rounded-lg">
              <CalendarIcon className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Total Appointments</p>
              <p className="text-xl font-bold text-gray-900">{totalAppointments}</p>
            </div>
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-green-100 rounded-lg">
              <UserCheck className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Today's Appointments</p>
              <p className="text-xl font-bold text-gray-900">{todayAppointments}</p>
            </div>
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-orange-100 rounded-lg">
              <Clock className="w-5 h-5 text-orange-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Upcoming</p>
              <p className="text-xl font-bold text-gray-900">{upcomingAppointments}</p>
            </div>
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-[#22C55E]/10 rounded-lg">
              <Activity className="w-5 h-5 text-[#22C55E]" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Completed</p>
              <p className="text-xl font-bold text-gray-900">{completedAppointments}</p>
            </div>
          </div>
        </Card>
      </div>

      {/* Filter Section */}
      <div className="mb-4">
        <div className="flex items-center space-x-2">
          <Filter className="w-4 h-4 text-gray-500" />
          <Select value={filter} onValueChange={(value: FilterOption) => setFilter(value)}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder="Filter appointments" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="All">All Appointments</SelectItem>
              <SelectItem value="Today">Today</SelectItem>
              <SelectItem value="Tomorrow">Tomorrow</SelectItem>
              <SelectItem value="This Week">This Week</SelectItem>
              <SelectItem value="Last Week">Last Week</SelectItem>
              <SelectItem value="Last 6 Months">Last 6 Months</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Appointment History */}
      <div className="space-y-4">
        <h2 className="text-lg font-semibold text-gray-900">Appointment History</h2>
        
        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <Card key={i} className="p-4">
                <div className="animate-pulse">
                  <div className="flex justify-between items-start mb-3">
                    <div className="h-5 bg-gray-200 rounded w-1/3"></div>
                    <div className="h-6 bg-gray-200 rounded w-20"></div>
                  </div>
                  <div className="space-y-2">
                    <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                    <div className="h-4 bg-gray-200 rounded w-2/3"></div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        ) : filteredAppointments.length > 0 ? (
          <div className="space-y-4">
            {filteredAppointments.map((appointment) => (
              <Card key={appointment.id} className="p-4">
                <div className="flex justify-between items-start mb-3">
                  <div className="flex items-center space-x-3">
                    <div className="p-2 bg-blue-100 rounded-lg">
                      <User className="w-5 h-5 text-blue-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900">{appointment.patientName}</h3>
                      <p className="text-sm text-gray-600">{appointment.age} years • {appointment.gender}</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    {appointment.paymentStatus && (
                      <Badge variant={appointment.paymentStatus === 'Paid' ? 'default' : 'secondary'}>
                        {appointment.paymentStatus}
                      </Badge>
                    )}
                    {getStatusBadge(appointment.status)}
                  </div>
                </div>
                
                <div className="space-y-2 mb-4">
                  <div className="flex items-center space-x-2 text-sm">
                    <CalendarIcon className="w-4 h-4 text-gray-400" />
                    <span className="text-gray-600">{appointment.appointmentDate}</span>
                    <Clock className="w-4 h-4 text-gray-400 ml-4" />
                    <span className="text-gray-600">{appointment.appointmentTime}</span>
                  </div>
                  <div className="flex items-center space-x-2 text-sm">
                    <User className="w-4 h-4 text-gray-400" />
                    <span className="text-gray-600">{appointment.doctorName}</span>
                    <span className="text-gray-400">•</span>
                    <span className="text-gray-600">{appointment.department}</span>
                  </div>
                  <div className="flex items-center space-x-2 text-sm">
                    <Phone className="w-4 h-4 text-gray-400" />
                    <span className="text-gray-600">{appointment.contactNumber}</span>
                  </div>
                  {appointment.paymentId && (
                    <div className="flex items-center space-x-2 text-sm">
                      <CreditCard className="w-4 h-4 text-gray-400" />
                      <span className="text-gray-600">Payment ID: {appointment.paymentId}</span>
                    </div>
                  )}
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <CalendarIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-600 mb-2">No Appointments Found</h3>
            <p className="text-gray-500">
              {filter === 'All' ? 'No appointments have been booked yet' : `No appointments found for ${filter.toLowerCase()}`}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}