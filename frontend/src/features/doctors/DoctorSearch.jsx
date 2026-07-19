import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Search, MapPin, Star } from 'lucide-react';
import { axiosClient } from '../../lib/axiosClient';

export default function DoctorSearch() {
  const [searchTerm, setSearchTerm] = useState('');
  const [specialty, setSpecialty] = useState('');

  // Fetch doctors with React Query
  const { data: response, isLoading, isError } = useQuery({
    queryKey: ['doctors', searchTerm, specialty],
    queryFn: async () => {
      const { data } = await axiosClient.get('/doctors', {
        params: { search: searchTerm, specialty }
      });
      return data.data;
    },
    // Prevent query from running until there's at least a default fetch
    keepPreviousData: true, 
  });

  const doctors = response || [];

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Find a Doctor</h1>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="text"
              className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500"
              placeholder="Search by doctor name or clinic..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          
          <select
            className="block w-full pl-3 pr-10 py-3 text-base border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500"
            value={specialty}
            onChange={(e) => setSpecialty(e.target.value)}
          >
            <option value="">All Specialties</option>
            <option value="Cardiologist">Cardiologist</option>
            <option value="Dermatologist">Dermatologist</option>
            <option value="Pediatrician">Pediatrician</option>
            <option value="Neurologist">Neurologist</option>
            <option value="General Physician">General Physician</option>
          </select>
        </div>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        </div>
      ) : isError ? (
        <div className="text-center py-12 text-red-500">Failed to load doctors. Please try again.</div>
      ) : doctors.length === 0 ? (
        <div className="text-center py-12 text-gray-500">No doctors found matching your criteria.</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {doctors.map((doctor) => (
            <div key={doctor.id} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow">
              <div className="p-6">
                <div className="flex items-center space-x-4 mb-4">
                  <div className="h-16 w-16 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 font-bold text-xl">
                    {doctor.user.firstName.charAt(0)}{doctor.user.lastName.charAt(0)}
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-gray-900">Dr. {doctor.user.firstName} {doctor.user.lastName}</h3>
                    <p className="text-sm text-primary-600 font-medium">{doctor.specialization}</p>
                  </div>
                </div>
                
                <div className="space-y-2 mb-6">
                  <div className="flex items-center text-sm text-gray-500">
                    <Star className="h-4 w-4 mr-2 text-yellow-400" />
                    <span>{doctor.experienceYears} Years Experience</span>
                  </div>
                  <div className="flex items-center text-sm text-gray-500">
                    <MapPin className="h-4 w-4 mr-2 text-gray-400" />
                    <span>{doctor.clinic.name}, {doctor.clinic.city}</span>
                  </div>
                </div>

                <Link
                  to={`/doctor/${doctor.id}`}
                  className="block w-full text-center bg-primary-50 text-primary-700 py-2.5 rounded-lg font-medium hover:bg-primary-100 transition-colors"
                >
                  View Profile & Book
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}