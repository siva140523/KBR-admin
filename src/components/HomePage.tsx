import { Card } from './ui/card';
import { Button } from './ui/button';
import { Users, Calendar, Bell, ChevronRight, LogOut } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { toast } from 'sonner@2.0.3';

interface HomePageProps {
  onNavigate: (tab: string) => void;
  stats: {
    totalDoctors: number;
    totalAppointments: number;
    pendingAlerts: number;
  };
}

export function HomePage({ onNavigate, stats }: HomePageProps) {
  const quickNavCards = [
    {
      id: 'doctors',
      title: 'Doctors',
      icon: Users,
      color: 'bg-blue-500',
      description: 'Manage medical staff'
    },
    {
      id: 'appointments',
      title: 'Appointments',
      icon: Calendar,
      color: 'bg-[#22C55E]',
      description: 'Book consultations'
    },
    {
      id: 'alerts',
      title: 'Alerts',
      icon: Bell,
      color: 'bg-orange-500',
      description: 'View notifications'
    }
  ];

  const { currentUser, logout } = useAuth();
  
  const handleLogout = async () => {
    try {
      const { error } = await logout();
      if (error) {
        toast.error(error);
      } else {
        toast.success('Logged out successfully');
      }
    } catch (err) {
      console.error('Logout error:', err);
      toast.error('Failed to logout');
    }
  };
  
  return (
    <div className="flex-1 p-4 pb-20 bg-gray-50">
      {/* Header */}
      <div className="mb-6">
        <div className="flex justify-between items-center mb-2">
          <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
          <Button 
            variant="outline" 
            size="sm" 
            className="flex items-center gap-1 text-xs"
            onClick={handleLogout}
          >
            <LogOut className="h-3 w-3" />
            Logout
          </Button>
        </div>
        <p className="text-gray-600">Welcome back to KBR Hospital !</p>
      </div>

      {/* Quick Navigation Cards */}
      <div className="mb-8">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
        <div className="space-y-3">
          {quickNavCards.map((card) => {
            const Icon = card.icon;
            return (
              <Card
                key={card.id}
                className="p-4 cursor-pointer hover:shadow-md transition-shadow"
                onClick={() => onNavigate(card.id)}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div className={`p-3 rounded-xl ${card.color}`}>
                      <Icon className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900">{card.title}</h3>
                      <p className="text-sm text-gray-500">{card.description}</p>
                    </div>
                  </div>
                  <ChevronRight className="w-5 h-5 text-gray-400" />
                </div>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Overview Stats */}
      <div className="mb-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Overview</h2>
        <div className="grid grid-cols-1 gap-4">
          <Card className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xl font-bold text-gray-900">{stats.totalDoctors}</p>
                <p className="text-sm text-gray-500">Total Doctors</p>
              </div>
              <Users className="w-8 h-8 text-blue-500" />
            </div>
          </Card>
          
          <Card className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xl font-bold text-gray-900">{stats.totalAppointments}</p>
                <p className="text-sm text-gray-500">Total Appointments</p>
              </div>
              <Calendar className="w-8 h-8 text-[#22C55E]" />
            </div>
          </Card>
          
          <Card className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xl font-bold text-gray-900">{stats.pendingAlerts}</p>
                <p className="text-sm text-gray-500">Pending Alerts</p>
              </div>
              <Bell className="w-8 h-8 text-orange-500" />
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}