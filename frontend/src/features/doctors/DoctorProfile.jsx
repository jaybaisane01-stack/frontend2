import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Calendar as CalendarIcon, Clock, MapPin, CheckCircle } from 'lucide-react';
import { axiosClient } from '../../lib/axiosClient';

export default function DoctorProfile() {
  const { id } = useParams();
  const navigate = useNavigate();
  
  // Get today's date formatted as YYYY-MM-DD for the input min attribute
  const today = new Date().toISOString().split('T')[0];
  const [selectedDate, setSelectedDate] = useState(today);
  const [selectedSlot, setSelectedSlot] = useState(null);

  // Fetch Doctor Details
  const { data: doctorData, isLoading: doctorLoading } = useQuery({
    queryKey: ['doctor', id],
    queryFn: async () => {
      const { data } = await axiosClient.get(`/doctors/${id}`);
      return data.data;
    },
  });

  // Fetch Available Slots for selected date
  const { data: slotsData, isLoading: slotsLoading } = useQuery({
    queryKey: ['slots', id, selectedDate],
    queryFn: async () => {
      const { data } = await axiosClient.get(`/doctors/${id}/slots`, {
        params: { date: selectedDate }
      });
      return data.data;
    },
    enabled: !!selectedDate, // Only run if a date is selected
  });

  // Booking Mutation
  const bookMutation = useMutation({
    mutationFn: async (bookingData) => {
      return await axiosClient.post('/appointments', bookingData);
    },
    onSuccess: () => {
      navigate('/dashboard', { state: { message: 'Appointment booked successfully!' } });
    }
  });

  const handleBook = () => {
    if (!selectedSlot) return;
    bookMutation.mutate({
      doctorId: id,
      date: selectedDate,
      startTime: selectedSlot.startTime,
      endTime: selectedSlot.endTime,
    });
  };

  if (doctorLoading) return <div className="text-center py-20">Loading profile...</div>;
  if (!doctorData) return <div className="text-center py-20">Doctor not found.</div>;

  return (
    <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* Doctor Info Sidebar */}
      <div className="lg:col-span-1 space-y-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 text-center">
          <div className="h-24 w-24 mx-auto rounded-full bg-primary-100 flex items-center justify-center text-primary-700 font-bold text-3xl mb-4">
             {doctorData.user.firstName.charAt(0)}{doctorData.user.lastName.charAt(0)}
          </div>
          <h2 className="text-2xl font-bold text-gray-900">Dr. {doctorData.user.firstName} {doctorData.user.lastName}</h2>
          <p className="text-primary-600 font-medium mb-4">{doctorData.specialization}</p>
          
          <div className="space-y-3 text-left border-t border-gray-100 pt-4">
            <div className="flex items-center text-sm text-gray-600">
              <CheckCircle className="h-4 w-4 mr-2 text-medical-teal" />
              <span>{doctorData.qualification}</span>
            </div>
            <div className="flex items-center text-sm text-gray-600">
              <MapPin className="h-4 w-4 mr-2 text-medical-teal" />
              <span>{doctorData.clinic.name}, {doctorData.clinic.address}</span>
            </div>
            <div className="flex items-center text-sm text-gray-600">
              <Clock className="h-4 w-4 mr-2 text-medical-teal" />
              <span>Consultation Fee: ${doctorData.consultationFee}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Booking Engine */}
      <div className="lg:col-span-2 space-y-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center">
            <CalendarIcon className="mr-2 h-5 w-5 text-primary-600" />
            Book an Appointment
          </h3>
          
          {/* Date Picker */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">Select Date</label>
            <input 
              type="date" 
              min={today}
              value={selectedDate}
              onChange={(e) => {
                setSelectedDate(e.target.value);
                setSelectedSlot(null); // Reset slot when date changes
              }}
              className="block w-full md:w-1/2 px-4 py-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500"
            />
          </div>

          {/* Time Slots */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Available Time Slots</label>
            {slotsLoading ? (
              <p className="text-sm text-gray-500">Checking availability...</p>
            ) : slotsData?.length > 0 ? (
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                {slotsData.map((slot, index) => (
                  <button
                    key={index}
                    onClick={() => setSelectedSlot(slot)}
                    className={`py-2 px-3 text-sm font-medium rounded-lg border transition-colors ${
                      selectedSlot?.startTime === slot.startTime
                        ? 'bg-primary-600 text-white border-primary-600'
                        : 'bg-white text-gray-700 border-gray-300 hover:border-primary-500 hover:text-primary-600'
                    }`}
                  >
                    {slot.startTime}
                  </button>
                ))}
              </div>
            ) : (
              <div className="bg-gray-50 p-4 rounded-lg text-sm text-gray-600 border border-gray-200">
                No slots available for this date. Please select another date.
              </div>
            )}
          </div>

          {/* Confirm Button */}
          <div className="mt-8 border-t border-gray-100 pt-6">
            <button
              onClick={handleBook}
              disabled={!selectedSlot || bookMutation.isLoading}
              className="w-full md:w-auto px-8 py-3 bg-primary-600 text-white font-medium rounded-lg hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {bookMutation.isLoading ? 'Booking...' : 'Confirm Appointment'}
            </button>
            {bookMutation.isError && (
              <p className="mt-2 text-sm text-red-500">Failed to book appointment. Try again.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}