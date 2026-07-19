import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Calendar, Clock, User, CheckCircle, XCircle } from 'lucide-react';
import { axiosClient } from '../../lib/axiosClient';

export default function DoctorDashboard() {
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState('TODAY'); // TODAY, UPCOMING, PAST

  // Fetch appointments assigned to this doctor
  const { data: appointments, isLoading } = useQuery({
    queryKey: ['doctor-appointments'],
    queryFn: async () => {
      const { data } = await axiosClient.get('/appointments');
      return data.data;
    },
  });

  // Mutation to update appointment status
  const updateStatusMutation = useMutation({
    mutationFn: async ({ id, status }) => {
      return await axiosClient.patch(`/appointments/${id}/status`, { status });
    },
    onSuccess: () => {
      // Invalidate cache to trigger a UI refetch automatically
      queryClient.invalidateQueries(['doctor-appointments']);
    }
  });

  const handleUpdateStatus = (id, status) => {
    if (window.confirm(`Are you sure you want to mark this as ${status}?`)) {
      updateStatusMutation.mutate({ id, status });
    }
  };

  // Basic client-side filtering for demonstration
  const filteredAppointments = appointments?.filter(apt => {
    const aptDate = new Date(apt.date).toDateString();
    const today = new Date().toDateString();
    
    if (filter === 'TODAY') return aptDate === today;
    if (filter === 'UPCOMING') return new Date(apt.date) > new Date() && aptDate !== today;
    return true; // ALL
  }) || [];

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">My Schedule</h1>
        
        <div className="mt-4 sm:mt-0 flex space-x-2 bg-white p-1 rounded-lg border border-gray-200">
          {['TODAY', 'UPCOMING', 'ALL'].map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-1.5 text-sm font-medium rounded-md transition-colors ${
                filter === f ? 'bg-primary-50 text-primary-700' : 'text-gray-500 hover:text-gray-900'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <div className="animate-pulse space-y-4">
          {[1, 2, 3].map(i => <div key={i} className="h-24 bg-white rounded-xl border border-gray-100"></div>)}
        </div>
      ) : filteredAppointments.length === 0 ? (
        <div className="bg-white p-12 rounded-xl border border-gray-100 text-center">
          <Calendar className="mx-auto h-12 w-12 text-gray-400 mb-4" />
          <h3 className="text-lg font-medium text-gray-900">No appointments found</h3>
          <p className="text-gray-500 mt-1">Enjoy your free time.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {filteredAppointments.map((apt) => (
            <div key={apt.id} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
              <div className="flex justify-between items-start">
                <div className="flex items-center space-x-4">
                  <div className="h-12 w-12 rounded-full bg-gray-100 flex items-center justify-center text-gray-600 font-bold">
                    <User className="h-6 w-6" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-gray-900">
                      {apt.patient.firstName} {apt.patient.lastName}
                    </h3>
                    <p className="text-sm text-gray-500">{apt.patient.phone}</p>
                  </div>
                </div>
                <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                  apt.status === 'CONFIRMED' ? 'bg-green-100 text-green-800' :
                  apt.status === 'COMPLETED' ? 'bg-blue-100 text-blue-800' :
                  'bg-gray-100 text-gray-800'
                }`}>
                  {apt.status}
                </span>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-4 border-t border-gray-100 pt-4">
                <div className="flex items-center text-sm text-gray-600">
                  <Calendar className="h-4 w-4 mr-2 text-primary-500" />
                  {new Date(apt.date).toLocaleDateString()}
                </div>
                <div className="flex items-center text-sm text-gray-600">
                  <Clock className="h-4 w-4 mr-2 text-primary-500" />
                  {apt.startTime} - {apt.endTime}
                </div>
              </div>

              {/* Action Buttons for Confirmed Appointments */}
              {apt.status === 'CONFIRMED' && (
                <div className="mt-6 flex space-x-3">
                  <button
                    onClick={() => handleUpdateStatus(apt.id, 'COMPLETED')}
                    disabled={updateStatusMutation.isLoading}
                    className="flex-1 flex justify-center items-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-medical-teal hover:bg-teal-700"
                  >
                    <CheckCircle className="h-4 w-4 mr-2" /> Mark Completed
                  </button>
                  <button
                    onClick={() => handleUpdateStatus(apt.id, 'NO_SHOW')}
                    disabled={updateStatusMutation.isLoading}
                    className="flex-1 flex justify-center items-center py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
                  >
                    <XCircle className="h-4 w-4 mr-2 text-red-500" /> No Show
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}