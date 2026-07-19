import { useQuery } from '@tanstack/react-query';
import { useLocation } from 'react-router-dom';
import { Calendar, Clock, MapPin } from 'lucide-react';
import { axiosClient } from '../../lib/axiosClient';

export default function PatientDashboard() {
  const location = useLocation();
  const successMessage = location.state?.message;

  const { data: appointments, isLoading } = useQuery({
    queryKey: ['my-appointments'],
    queryFn: async () => {
      const { data } = await axiosClient.get('/appointments');
      return data.data;
    },
  });

  const getStatusColor = (status) => {
    switch(status) {
      case 'CONFIRMED': return 'bg-green-100 text-green-800';
      case 'PENDING': return 'bg-yellow-100 text-yellow-800';
      case 'CANCELLED': return 'bg-red-100 text-red-800';
      case 'COMPLETED': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {successMessage && (
        <div className="bg-green-50 border-l-4 border-green-500 p-4 rounded text-green-700 font-medium">
          {successMessage}
        </div>
      )}

      <h1 className="text-2xl font-bold text-gray-900">My Appointments</h1>

      {isLoading ? (
        <div className="animate-pulse space-y-4">
          {[1, 2, 3].map(i => (
            <div key={i} className="h-32 bg-white rounded-xl border border-gray-100"></div>
          ))}
        </div>
      ) : appointments?.length === 0 ? (
        <div className="bg-white p-12 rounded-xl border border-gray-100 text-center">
          <Calendar className="mx-auto h-12 w-12 text-gray-400 mb-4" />
          <h3 className="text-lg font-medium text-gray-900">No appointments yet</h3>
          <p className="text-gray-500 mt-1">Book your first consultation today.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {appointments?.map((apt) => (
            <div key={apt.id} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex flex-col md:flex-row items-start md:items-center justify-between">
              
              <div className="flex items-start space-x-4">
                <div className="h-12 w-12 rounded-full bg-primary-50 flex items-center justify-center text-primary-700 font-bold">
                  {apt.doctor.user.firstName.charAt(0)}
                </div>
                <div>
                  <h3 className="text-lg font-bold text-gray-900">Dr. {apt.doctor.user.firstName} {apt.doctor.user.lastName}</h3>
                  <p className="text-sm text-gray-500">{apt.doctor.specialization}</p>
                  
                  <div className="mt-3 flex flex-wrap gap-4">
                    <div className="flex items-center text-sm text-gray-600">
                      <Calendar className="h-4 w-4 mr-1.5 text-primary-500" />
                      {new Date(apt.date).toLocaleDateString()}
                    </div>
                    <div className="flex items-center text-sm text-gray-600">
                      <Clock className="h-4 w-4 mr-1.5 text-primary-500" />
                      {apt.startTime} - {apt.endTime}
                    </div>
                    <div className="flex items-center text-sm text-gray-600">
                      <MapPin className="h-4 w-4 mr-1.5 text-primary-500" />
                      {apt.doctor.clinic.name}
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-4 md:mt-0 flex flex-col items-end">
                <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(apt.status)}`}>
                  {apt.status}
                </span>
                {apt.status === 'CONFIRMED' && (
                  <button className="mt-3 text-sm text-red-600 hover:text-red-800 font-medium transition-colors">
                    Cancel Appointment
                  </button>
                )}
              </div>
              
            </div>
          ))}
        </div>
      )}
    </div>
  );
}