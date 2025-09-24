import { useState, useEffect } from 'react';
import { Calendar, Users, CreditCard, FileText, TrendingUp, Clock, Filter, Search } from 'lucide-react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Badge } from './ui/badge';
import { InvoiceScreen } from './InvoiceScreen';
import { FirebaseService } from '../services/firebase';
import { toast } from 'sonner@2.0.3';

interface Invoice {
  id: string;
  appointmentId: string;
  patientName: string;
  doctorName: string;
  consultationFee: number;
  paymentId: string;
  paymentStatus: string;
  paymentMethod: string;
  createdAt: string;
  appointmentDate: string;
  appointmentTime: string;
}

interface Appointment {
  id: string;
  patientName: string;
  doctorName: string;
  appointmentDate: string;
  appointmentTime: string;
  status: string;
  createdAt: string;
}

interface AdminDashboardProps {
  onBack: () => void;
}

export function AdminDashboard({ onBack }: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState('overview');
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterPeriod, setFilterPeriod] = useState('all');
  const [isInitializing, setIsInitializing] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setIsLoading(true);
      const [invoicesData, appointmentsData] = await Promise.all([
        FirebaseService.getInvoices(),
        FirebaseService.getAppointments()
      ]);
      
      setInvoices(invoicesData);
      setAppointments(appointmentsData);
    } catch (error) {
      console.error('Error loading admin data:', error);
      toast.error('Failed to load dashboard data');
    } finally {
      setIsLoading(false);
    }
  };

  const initializeFirebaseData = async () => {
    try {
      setIsInitializing(true);
      toast.info('Initializing Firebase with sample data...');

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
        }
      ];

      // Add doctors first
      const addedDoctors = [];
      for (const doctor of sampleDoctors) {
        const addedDoctor = await FirebaseService.addDoctor(doctor);
        addedDoctors.push(addedDoctor);
      }

      // Sample appointments using the added doctors
      const sampleAppointments = [
        {
          patientName: 'Arjun Mehta',
          age: 35,
          gender: 'Male' as const,
          contactNumber: '+91 90123 45678',
          department: 'Cardiology',
          doctorId: addedDoctors[0].id,
          doctorName: addedDoctors[0].name,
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
          doctorId: addedDoctors[1].id,
          doctorName: addedDoctors[1].name,
          appointmentDate: '2024-09-24',
          appointmentTime: '2:30 PM',
          status: 'Completed' as const,
          email: 'kavya.reddy@email.com',
          problem: 'Skin rash and allergic reaction'
        }
      ];

      // Add appointments
      for (const appointment of sampleAppointments) {
        await FirebaseService.addAppointment(appointment);
      }

      // Add sample notifications
      const sampleNotifications = [
        {
          title: 'New Appointment Request',
          message: 'Patient Arjun Mehta has requested an appointment with Dr. Rajesh Kumar.',
          type: 'appointment_booked' as const,
          recipientType: 'admin' as const,
          isRead: false
        },
        {
          title: 'Payment Received',
          message: 'Payment of ₹600 received from patient Kavya Reddy.',
          type: 'payment_success' as const,
          recipientType: 'admin' as const,
          isRead: false
        }
      ];

      for (const notification of sampleNotifications) {
        await FirebaseService.addNotification(notification);
      }

      toast.success('Firebase initialized successfully with sample data!');
      // Reload data to show the new additions
      await loadData();

    } catch (error) {
      console.error('Error initializing Firebase:', error);
      toast.error('Failed to initialize Firebase data');
    } finally {
      setIsInitializing(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR'
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const getFilteredData = () => {
    const now = new Date();
    let filtered = [...invoices];

    // Apply time filter
    switch (filterPeriod) {
      case 'today':
        filtered = filtered.filter(invoice => {
          const invoiceDate = new Date(invoice.createdAt);
          return invoiceDate.toDateString() === now.toDateString();
        });
        break;
      case 'week':
        const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        filtered = filtered.filter(invoice => new Date(invoice.createdAt) >= weekAgo);
        break;
      case 'month':
        const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        filtered = filtered.filter(invoice => new Date(invoice.createdAt) >= monthAgo);
        break;
      case '6months':
        const sixMonthsAgo = new Date(now.getTime() - 180 * 24 * 60 * 60 * 1000);
        filtered = filtered.filter(invoice => new Date(invoice.createdAt) >= sixMonthsAgo);
        break;
    }

    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter(invoice =>
        invoice.patientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        invoice.doctorName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        invoice.paymentId.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    return filtered;
  };

  const calculateStats = () => {
    const today = new Date().toDateString();
    const paidInvoices = invoices.filter(inv => inv.paymentStatus === 'Paid');
    const todayAppointments = appointments.filter(apt => 
      new Date(apt.appointmentDate).toDateString() === today
    );

    return {
      totalAppointments: appointments.length,
      totalRevenue: paidInvoices.reduce((sum, inv) => sum + inv.consultationFee, 0),
      pendingInvoices: invoices.filter(inv => inv.paymentStatus !== 'Paid').length,
      todayBookings: todayAppointments.length
    };
  };

  const stats = calculateStats();
  const filteredInvoices = getFilteredData();

  if (selectedInvoice) {
    return (
      <InvoiceScreen
        invoice={selectedInvoice}
        onBack={() => setSelectedInvoice(null)}
      />
    );
  }

  return (
    <div className="flex flex-col h-full bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-4 py-4">
        <div className="flex items-center justify-between">
          <h1 className="text-lg font-medium">Admin Dashboard</h1>
          <Button
            variant="outline"
            size="sm"
            onClick={initializeFirebaseData}
            disabled={isInitializing}
            className="text-xs"
          >
            {isInitializing ? 'Initializing...' : 'Init Firebase Data'}
          </Button>
        </div>
        
        {/* Tab Navigation */}
        <div className="flex space-x-1 mt-4 bg-gray-100 p-1 rounded-lg">
          <Button
            variant={activeTab === 'overview' ? 'default' : 'ghost'}
            size="sm"
            onClick={() => setActiveTab('overview')}
            className="flex-1"
          >
            Overview
          </Button>
          <Button
            variant={activeTab === 'invoices' ? 'default' : 'ghost'}
            size="sm"
            onClick={() => setActiveTab('invoices')}
            className="flex-1"
          >
            Invoices
          </Button>
          <Button
            variant={activeTab === 'appointments' ? 'default' : 'ghost'}
            size="sm"
            onClick={() => setActiveTab('appointments')}
            className="flex-1"
          >
            Appointments
          </Button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        {activeTab === 'overview' && (
          <div className="space-y-4">
            {/* Stats Cards */}
            <div className="grid grid-cols-2 gap-3">
              <Card className="p-4">
                <div className="flex items-center space-x-3">
                  <div className="bg-blue-100 p-2 rounded-lg">
                    <Calendar className="h-5 w-5 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Total Appointments</p>
                    <p className="text-xl font-medium">{stats.totalAppointments}</p>
                  </div>
                </div>
              </Card>

              <Card className="p-4">
                <div className="flex items-center space-x-3">
                  <div className="bg-green-100 p-2 rounded-lg">
                    <CreditCard className="h-5 w-5 text-green-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Total Revenue</p>
                    <p className="text-xl font-medium">{formatCurrency(stats.totalRevenue)}</p>
                  </div>
                </div>
              </Card>

              <Card className="p-4">
                <div className="flex items-center space-x-3">
                  <div className="bg-orange-100 p-2 rounded-lg">
                    <FileText className="h-5 w-5 text-orange-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Pending Invoices</p>
                    <p className="text-xl font-medium">{stats.pendingInvoices}</p>
                  </div>
                </div>
              </Card>

              <Card className="p-4">
                <div className="flex items-center space-x-3">
                  <div className="bg-purple-100 p-2 rounded-lg">
                    <Clock className="h-5 w-5 text-purple-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Today's Bookings</p>
                    <p className="text-xl font-medium">{stats.todayBookings}</p>
                  </div>
                </div>
              </Card>
            </div>

            {/* Recent Invoices */}
            <Card className="p-4">
              <h2 className="font-medium mb-3 flex items-center space-x-2">
                <FileText className="h-5 w-5 text-blue-600" />
                <span>Recent Invoices</span>
              </h2>
              <div className="space-y-3">
                {invoices.slice(0, 5).map(invoice => (
                  <div key={invoice.id} className="flex items-center justify-between p-2 hover:bg-gray-50 rounded">
                    <div className="flex-1">
                      <p className="font-medium text-sm">{invoice.patientName}</p>
                      <p className="text-xs text-gray-500">{invoice.doctorName}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-medium text-sm">{formatCurrency(invoice.consultationFee)}</p>
                      <Badge variant={invoice.paymentStatus === 'Paid' ? 'default' : 'secondary'} className="text-xs">
                        {invoice.paymentStatus}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            {/* Today's Appointments */}
            <Card className="p-4">
              <h2 className="font-medium mb-3 flex items-center space-x-2">
                <Calendar className="h-5 w-5 text-green-600" />
                <span>Today's Appointments</span>
              </h2>
              <div className="space-y-3">
                {appointments
                  .filter(apt => new Date(apt.appointmentDate).toDateString() === new Date().toDateString())
                  .slice(0, 5)
                  .map(appointment => (
                    <div key={appointment.id} className="flex items-center justify-between p-2 hover:bg-gray-50 rounded">
                      <div className="flex-1">
                        <p className="font-medium text-sm">{appointment.patientName}</p>
                        <p className="text-xs text-gray-500">{appointment.doctorName}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-medium text-sm">{appointment.appointmentTime}</p>
                        <Badge variant="outline" className="text-xs">
                          {appointment.status}
                        </Badge>
                      </div>
                    </div>
                  ))}
              </div>
            </Card>
          </div>
        )}

        {activeTab === 'invoices' && (
          <div className="space-y-4">
            {/* Filters */}
            <div className="flex space-x-2">
              <div className="flex-1">
                <Input
                  placeholder="Search invoices..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full"
                />
              </div>
              <Select value={filterPeriod} onValueChange={setFilterPeriod}>
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Time</SelectItem>
                  <SelectItem value="today">Today</SelectItem>
                  <SelectItem value="week">Last Week</SelectItem>
                  <SelectItem value="month">Last Month</SelectItem>
                  <SelectItem value="6months">Last 6 Months</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Invoice List */}
            <div className="space-y-3">
              {filteredInvoices.map(invoice => (
                <Card key={invoice.id} className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-1">
                        <span className="font-medium">{invoice.patientName}</span>
                        <Badge variant={invoice.paymentStatus === 'Paid' ? 'default' : 'secondary'}>
                          {invoice.paymentStatus}
                        </Badge>
                      </div>
                      <p className="text-sm text-gray-600 mb-1">{invoice.doctorName}</p>
                      <p className="text-xs text-gray-500">
                        {formatDate(invoice.createdAt)} • {invoice.paymentMethod}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-medium text-green-600 mb-1">
                        {formatCurrency(invoice.consultationFee)}
                      </p>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setSelectedInvoice(invoice)}
                      >
                        View
                      </Button>
                    </div>
                  </div>
                </Card>
              ))}
            </div>

            {filteredInvoices.length === 0 && (
              <div className="text-center py-8">
                <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500">No invoices found</p>
              </div>
            )}
          </div>
        )}

        {activeTab === 'appointments' && (
          <div className="space-y-3">
            {appointments.map(appointment => (
              <Card key={appointment.id} className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-1">
                      <span className="font-medium">{appointment.patientName}</span>
                      <Badge variant="outline">
                        {appointment.status}
                      </Badge>
                    </div>
                    <p className="text-sm text-gray-600 mb-1">{appointment.doctorName}</p>
                    <p className="text-xs text-gray-500">
                      {formatDate(appointment.appointmentDate)} at {appointment.appointmentTime}
                    </p>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}