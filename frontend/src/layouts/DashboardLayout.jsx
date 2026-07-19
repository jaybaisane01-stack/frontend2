import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { LogOut, Calendar, User, Search, Settings, Activity } from 'lucide-react';
import clsx from 'clsx';

export default function DashboardLayout() {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // Define navigation based on Role
  const getNavLinks = () => {
    switch (user?.role) {
      case 'PATIENT':
        return [
          { name: 'Find Doctors', path: '/search', icon: Search },
          { name: 'My Appointments', path: '/dashboard', icon: Calendar },
          { name: 'Profile', path: '/profile', icon: User },
        ];
      case 'DOCTOR':
        return [
          { name: 'Schedule', path: '/doctor/dashboard', icon: Calendar },
          { name: 'My Patients', path: '/doctor/patients', icon: User },
          { name: 'Availability', path: '/doctor/availability', icon: Activity },
          { name: 'Settings', path: '/doctor/settings', icon: Settings },
        ];
      case 'SUPER_ADMIN':
        return [
          { name: 'Overview', path: '/admin/dashboard', icon: Activity },
          { name: 'Manage Doctors', path: '/admin/doctors', icon: User },
        ];
      default:
        return [];
    }
  };

  const navLinks = getNavLinks();

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar Navigation */}
      <aside className="w-64 bg-white border-r border-gray-200 hidden md:flex flex-col shadow-sm">
        <div className="h-16 flex items-center px-6 border-b border-gray-200">
          <span className="text-xl font-bold text-primary-600">MediBook</span>
        </div>
        <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
          {navLinks.map((link) => {
            const Icon = link.icon;
            const isActive = location.pathname === link.path;
            return (
              <Link
                key={link.name}
                to={link.path}
                className={clsx(
                  'flex items-center px-2 py-2 text-sm font-medium rounded-md transition-colors',
                  isActive 
                    ? 'bg-primary-50 text-primary-700' 
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                )}
              >
                <Icon className={clsx('mr-3 flex-shrink-0 h-5 w-5', isActive ? 'text-primary-700' : 'text-gray-400')} />
                {link.name}
              </Link>
            );
          })}
        </nav>
        <div className="p-4 border-t border-gray-200">
          <div className="flex items-center mb-4">
            <div className="h-8 w-8 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 font-bold">
              {user?.firstName?.charAt(0)}
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-700">{user?.firstName} {user?.lastName}</p>
              <p className="text-xs text-gray-500 capitalize">{user?.role.toLowerCase()}</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center w-full px-2 py-2 text-sm font-medium text-red-600 rounded-md hover:bg-red-50 transition-colors"
          >
            <LogOut className="mr-3 h-5 w-5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Mobile header could go here */}
        <div className="flex-1 overflow-y-auto bg-gray-50 p-6 md:p-8">
          <Outlet /> {/* This renders the specific page content */}
        </div>
      </main>
    </div>
  );
}