import { useState } from 'react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from './ui/dialog';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Plus, User, DollarSign, Stethoscope, Loader2 } from 'lucide-react';
import { FirebaseService } from '../services/firebase';
import { toast } from 'sonner@2.0.3';

interface Doctor {
  id: string;
  name: string;
  specialization: string;
  consultationFee: number;
  contact?: string;
}

interface DoctorsPageProps {
  doctors: Doctor[];
  onAddDoctor: (doctor: Doctor) => void;
  isLoading?: boolean;
}

export function DoctorsPage({ doctors, onAddDoctor, isLoading = false }: DoctorsPageProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    specialization: '',
    consultationFee: '',
    contact: ''
  });

  const specializations = [
    'Cardiologist',
    'Dermatologist',
    'Pediatrician',
    'Neurologist',
    'Orthopedic',
    'Psychiatrist',
    'General Physician',
    'Gynecologist'
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.name && formData.specialization && formData.consultationFee) {
      setIsSubmitting(true);
      try {
        // Save to Firebase
        const newDoctor = await FirebaseService.addDoctor({
          name: formData.name,
          specialization: formData.specialization,
          consultationFee: parseFloat(formData.consultationFee),
          contact: formData.contact || undefined
        });
        
        // Update local state
        onAddDoctor(newDoctor);
        
        // Reset form and close modal
        setFormData({ name: '', specialization: '', consultationFee: '', contact: '' });
        setIsModalOpen(false);
      } catch (error) {
        console.error('Error adding doctor:', error);
        toast.error('Failed to add doctor to Firebase. Please try again.');
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  return (
    <div className="flex-1 p-4 pb-20 bg-gray-50">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Doctors</h1>
        <p className="text-gray-600">Manage medical staff and specialists</p>
      </div>

      {/* Doctors List */}
      {isLoading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <Card key={i} className="p-4">
              <div className="flex items-start space-x-4">
                <div className="p-3 bg-gray-200 rounded-full animate-pulse">
                  <div className="w-6 h-6"></div>
                </div>
                <div className="flex-1">
                  <div className="h-5 bg-gray-200 rounded animate-pulse mb-2"></div>
                  <div className="h-4 bg-gray-200 rounded animate-pulse w-3/4 mb-2"></div>
                  <div className="h-4 bg-gray-200 rounded animate-pulse w-1/2"></div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <div className="space-y-4">
          {doctors.map((doctor) => (
            <Card key={doctor.id} className="p-4">
            <div className="flex items-start space-x-4">
              <div className="p-3 bg-blue-100 rounded-full">
                <User className="w-6 h-6 text-blue-600" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-gray-900">{doctor.name}</h3>
                <div className="flex items-center space-x-2 mt-1">
                  <Stethoscope className="w-4 h-4 text-gray-500" />
                  <p className="text-gray-600">{doctor.specialization}</p>
                </div>
                <div className="flex items-center space-x-2 mt-2">
                  <DollarSign className="w-4 h-4 text-[#22C55E]" />
                  <p className="font-semibold text-[#22C55E]">${doctor.consultationFee}</p>
                </div>
                {doctor.contact && (
                  <p className="text-sm text-gray-500 mt-1">{doctor.contact}</p>
                )}
              </div>
            </div>
          </Card>
        ))}
        </div>
      )}

      {!isLoading && doctors.length === 0 && (
        <div className="text-center py-12">
          <User className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-600 mb-2">No Doctors Found</h3>
          <p className="text-gray-500">Start by adding your first doctor to the system</p>
        </div>
      )}

      {/* Floating Action Button */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogTrigger asChild>
          <Button
            className="fixed bottom-24 right-6 w-14 h-14 rounded-full bg-[#2563EB] hover:bg-blue-700 shadow-lg z-40"
            size="icon"
          >
            <Plus className="w-6 h-6" />
          </Button>
        </DialogTrigger>
        <DialogContent className="mx-4 max-w-md">
          <DialogHeader>
            <DialogTitle>Add New Doctor</DialogTitle>
            <DialogDescription>
              Enter the doctor's information to add them to the medical staff directory.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="name">Doctor Name</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Enter doctor's name"
                required
              />
            </div>
            
            <div>
              <Label htmlFor="specialization">Specialization</Label>
              <Select
                value={formData.specialization}
                onValueChange={(value) => setFormData({ ...formData, specialization: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select specialization" />
                </SelectTrigger>
                <SelectContent>
                  {specializations.map((spec) => (
                    <SelectItem key={spec} value={spec}>
                      {spec}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <Label htmlFor="fee">Consultation Fee ($)</Label>
              <Input
                id="fee"
                type="number"
                value={formData.consultationFee}
                onChange={(e) => setFormData({ ...formData, consultationFee: e.target.value })}
                placeholder="Enter consultation fee"
                required
              />
            </div>
            
            <div>
              <Label htmlFor="contact">Contact Info (Optional)</Label>
              <Input
                id="contact"
                value={formData.contact}
                onChange={(e) => setFormData({ ...formData, contact: e.target.value })}
                placeholder="Phone or email"
              />
            </div>
            
            <div className="flex space-x-2 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsModalOpen(false)}
                className="flex-1"
                disabled={isSubmitting}
              >
                Cancel
              </Button>
              <Button 
                type="submit" 
                className="flex-1 bg-[#2563EB] hover:bg-blue-700"
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Saving to Firebase...
                  </>
                ) : (
                  'Add Doctor'
                )}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}