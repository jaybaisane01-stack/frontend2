import { useQuery } from '@tanstack/react-query';
import { Users, Stethoscope, Activity, Building2 } from 'lucide-react';
import { axiosClient } from '../../lib/axiosClient';

export default function AdminDashboard() {
  const { data: stats, isLoading } = useQuery({
    queryKey: ['admin-stats'],
    queryFn: async () => {
      const { data } = await axiosClient.get('/admin/stats');
      return data.data;
    },
  });

  if (isLoading) return <div className="p-8 text-center">Loading analytics...</div>;

  const statCards = [
    { name: 'Total Patients', value: stats.users.patients, icon: Users, color: 'text-blue-600', bg: 'bg-blue-100' },
    { name: 'Total Doctors', value: stats.users.doctors, icon: Stethoscope, color: 'text-teal-600', bg: 'bg-teal-100' },
    { name: 'Pending Verification', value: stats.users.pendingDoctors, icon: Activity, color: 'text-yellow-600', bg: 'bg-yellow-100' },
    { name: 'Today\'s Appointments', value: stats.appointments.today, icon: Activity, color: 'text-indigo-600', bg: 'bg-indigo-100' },
  ];

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Platform Overview</h1>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.name} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center space-x-4">
              <div className={`h-12 w-12 rounded-full flex items-center justify-center ${card.bg}`}>
                <Icon className={`h-6 w-6 ${card.color}`} />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-500">{card.name}</p>
                <p className="text-2xl font-bold text-gray-900">{card.value}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}