import { useState } from 'react';
import { ArrowLeft, Calendar, Clock, User, Phone, Mail, FileText } from 'lucide-react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { toast } from 'sonner@2.0.3';

interface Doctor {
  id: string;
  name: string;
  specialization: string;
  consultationFee: number;
}

interface BookingFormProps {
  doctor: Doctor;
  onBack: () => void;
  onProceedToPayment: (appointmentData: any) => void;
}

export function BookingForm({ doctor, onBack, onProceedToPayment }: BookingFormProps) {
  const [formData, setFormData] = useState({
    patientName: '',
    age: '',
    gender: '',
    contactNumber: '',
    email: '',
    problem: '',
    appointmentDate: '',
    appointmentTime: ''
  });

  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  // Generate available time slots
  const timeSlots = [
    '9:00 AM', '9:30 AM', '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM',
    '2:00 PM', '2:30 PM', '3:00 PM', '3:30 PM', '4:00 PM', '4:30 PM', '5:00 PM'
  ];

  // Generate available dates (next 30 days, excluding Sundays)
  const generateAvailableDates = () => {
    const dates = [];
    const today = new Date();
    
    for (let i = 1; i <= 30; i++) {
      const date = new Date(today);
      date.setDate(today.getDate() + i);
      
      // Skip Sundays (0 = Sunday)
      if (date.getDay() !== 0) {
        dates.push(date.toISOString().split('T')[0]);
      }
    }
    
    return dates;
  };

  const availableDates = generateAvailableDates();

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR'
    }).format(amount);
  };

  const validateForm = () => {
    const newErrors: { [key: string]: string } = {};

    if (!formData.patientName.trim()) {
      newErrors.patientName = 'Patient name is required';
    }

    if (!formData.age || parseInt(formData.age) < 1 || parseInt(formData.age) > 120) {
      newErrors.age = 'Please enter a valid age';
    }

    if (!formData.gender) {
      newErrors.gender = 'Please select gender';
    }

    if (!formData.contactNumber.trim()) {
      newErrors.contactNumber = 'Contact number is required';
    } else if (!/^[+]?[\d\s()-]{10,}$/.test(formData.contactNumber)) {
      newErrors.contactNumber = 'Please enter a valid contact number';
    }

    if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    if (!formData.appointmentDate) {
      newErrors.appointmentDate = 'Please select an appointment date';
    }

    if (!formData.appointmentTime) {
      newErrors.appointmentTime = 'Please select an appointment time';
    }

    if (!formData.problem.trim()) {
      newErrors.problem = 'Please describe your medical concern';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (validateForm()) {
      const appointmentData = {
        patientName: formData.patientName,
        age: parseInt(formData.age),
        gender: formData.gender,
        contactNumber: formData.contactNumber,
        email: formData.email,
        problem: formData.problem,
        department: doctor.specialization,
        doctorId: doctor.id,
        doctorName: doctor.name,
        appointmentDate: formData.appointmentDate,
        appointmentTime: formData.appointmentTime,
        consultationFee: doctor.consultationFee,
        appointmentId: `APT-${Date.now()}`
      };

      onProceedToPayment(appointmentData);
    } else {
      toast.error('Please fill in all required fields correctly');
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <div className="flex flex-col h-full bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-4 py-4 flex items-center space-x-3">
        <Button variant="ghost" size="sm" onClick={onBack} className="p-2">
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <h1 className="text-lg font-medium">Book Appointment</h1>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* Doctor Info */}
        <Card className="p-4">
          <div className="flex items-center space-x-3">
            <div className="bg-blue-100 p-3 rounded-full">
              <User className="h-6 w-6 text-blue-600" />
            </div>
            <div className="flex-1">
              <h2 className="font-medium">{doctor.name}</h2>
              <p className="text-gray-600">{doctor.specialization}</p>
              <p className="text-green-600 font-medium">{formatCurrency(doctor.consultationFee)}</p>
            </div>
          </div>
        </Card>

        {/* Booking Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Patient Information */}
          <Card className="p-4">
            <h3 className="font-medium mb-4 flex items-center space-x-2">
              <User className="h-5 w-5 text-blue-600" />
              <span>Patient Information</span>
            </h3>
            
            <div className="space-y-4">
              <div>
                <Label htmlFor="patientName">Full Name *</Label>
                <Input
                  id="patientName"
                  placeholder="Enter patient's full name"
                  value={formData.patientName}
                  onChange={(e) => handleInputChange('patientName', e.target.value)}
                  className={errors.patientName ? 'border-red-500' : ''}
                />
                {errors.patientName && (
                  <p className="text-red-500 text-sm mt-1">{errors.patientName}</p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label htmlFor="age">Age *</Label>
                  <Input
                    id="age"
                    type="number"
                    placeholder="Age"
                    value={formData.age}
                    onChange={(e) => handleInputChange('age', e.target.value)}
                    className={errors.age ? 'border-red-500' : ''}
                  />
                  {errors.age && (
                    <p className="text-red-500 text-sm mt-1">{errors.age}</p>
                  )}
                </div>

                <div>
                  <Label htmlFor="gender">Gender *</Label>
                  <Select value={formData.gender} onValueChange={(value) => handleInputChange('gender', value)}>
                    <SelectTrigger className={errors.gender ? 'border-red-500' : ''}>
                      <SelectValue placeholder="Select" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Male">Male</SelectItem>
                      <SelectItem value="Female">Female</SelectItem>
                      <SelectItem value="Other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                  {errors.gender && (
                    <p className="text-red-500 text-sm mt-1">{errors.gender}</p>
                  )}
                </div>
              </div>
            </div>
          </Card>

          {/* Contact Information */}
          <Card className="p-4">
            <h3 className="font-medium mb-4 flex items-center space-x-2">
              <Phone className="h-5 w-5 text-green-600" />
              <span>Contact Information</span>
            </h3>
            
            <div className="space-y-4">
              <div>
                <Label htmlFor="contactNumber">Contact Number *</Label>
                <Input
                  id="contactNumber"
                  placeholder="+91 98765 43210"
                  value={formData.contactNumber}
                  onChange={(e) => handleInputChange('contactNumber', e.target.value)}
                  className={errors.contactNumber ? 'border-red-500' : ''}
                />
                {errors.contactNumber && (
                  <p className="text-red-500 text-sm mt-1">{errors.contactNumber}</p>
                )}
              </div>

              <div>
                <Label htmlFor="email">Email Address (Optional)</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="patient@example.com"
                  value={formData.email}
                  onChange={(e) => handleInputChange('email', e.target.value)}
                  className={errors.email ? 'border-red-500' : ''}
                />
                {errors.email && (
                  <p className="text-red-500 text-sm mt-1">{errors.email}</p>
                )}
              </div>
            </div>
          </Card>

          {/* Appointment Schedule */}
          <Card className="p-4">
            <h3 className="font-medium mb-4 flex items-center space-x-2">
              <Calendar className="h-5 w-5 text-purple-600" />
              <span>Appointment Schedule</span>
            </h3>
            
            <div className="space-y-4">
              <div>
                <Label htmlFor="appointmentDate">Preferred Date *</Label>
                <Select value={formData.appointmentDate} onValueChange={(value) => handleInputChange('appointmentDate', value)}>
                  <SelectTrigger className={errors.appointmentDate ? 'border-red-500' : ''}>
                    <SelectValue placeholder="Select date" />
                  </SelectTrigger>
                  <SelectContent>
                    {availableDates.map(date => (
                      <SelectItem key={date} value={date}>
                        {formatDate(date)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.appointmentDate && (
                  <p className="text-red-500 text-sm mt-1">{errors.appointmentDate}</p>
                )}
              </div>

              <div>
                <Label htmlFor="appointmentTime">Preferred Time *</Label>
                <Select value={formData.appointmentTime} onValueChange={(value) => handleInputChange('appointmentTime', value)}>
                  <SelectTrigger className={errors.appointmentTime ? 'border-red-500' : ''}>
                    <SelectValue placeholder="Select time" />
                  </SelectTrigger>
                  <SelectContent>
                    {timeSlots.map(time => (
                      <SelectItem key={time} value={time}>
                        {time}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.appointmentTime && (
                  <p className="text-red-500 text-sm mt-1">{errors.appointmentTime}</p>
                )}
              </div>
            </div>
          </Card>

          {/* Medical Information */}
          <Card className="p-4">
            <h3 className="font-medium mb-4 flex items-center space-x-2">
              <FileText className="h-5 w-5 text-orange-600" />
              <span>Medical Information</span>
            </h3>
            
            <div>
              <Label htmlFor="problem">Describe your problem/concern *</Label>
              <Textarea
                id="problem"
                placeholder="Please describe your symptoms, concerns, or reason for consultation..."
                value={formData.problem}
                onChange={(e) => handleInputChange('problem', e.target.value)}
                className={`min-h-[100px] ${errors.problem ? 'border-red-500' : ''}`}
              />
              {errors.problem && (
                <p className="text-red-500 text-sm mt-1">{errors.problem}</p>
              )}
            </div>
          </Card>

          {/* Fee Summary */}
          <Card className="p-4">
            <h3 className="font-medium mb-3">Fee Summary</h3>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-gray-600">Consultation Fee</span>
                <span>{formatCurrency(doctor.consultationFee)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Platform Fee</span>
                <span>₹0</span>
              </div>
              <div className="border-t pt-2">
                <div className="flex justify-between font-medium">
                  <span>Total Amount</span>
                  <span className="text-green-600">{formatCurrency(doctor.consultationFee)}</span>
                </div>
              </div>
            </div>
          </Card>
        </form>
      </div>

      {/* Proceed Button */}
      <div className="bg-white border-t border-gray-200 p-4">
        <Button onClick={handleSubmit} className="w-full">
          Proceed to Payment
        </Button>
      </div>
    </div>
  );
}