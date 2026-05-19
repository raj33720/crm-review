import { useState } from 'react';
import { LogOut, User, Menu, X } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { toast } from 'sonner';
import { useAuthStore } from '../../store/authStore';
import { GlobalSearch } from '../GlobalSearch/GlobalSearch';
import { ConfirmDialog } from '../ui/ConfirmDialog';

const mobileNavItems = [
  { to: '/', label: 'Dashboard' },
  { to: '/leads', label: 'Leads' },
];

export function Header() {
  const { user, logout } = useAuthStore();
  const [showLogout, setShowLogout] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);

  const handleLogout = () => {
    logout();
    toast.success('Logged out successfully');
    setShowLogout(false);
  };

  return (
    <>
      <header className="h-16 border-b border-gray-200 bg-white px-4 sm:px-6 flex items-center justify-between gap-4 shrink-0">
        <div className="flex items-center gap-4 sm:gap-8 flex-1 min-w-0">
          {/* Mobile menu toggle */}
          <button
            onClick={() => setMobileMenu(!mobileMenu)}
            className="md:hidden p-2 rounded-lg text-gray-500 hover:bg-gray-100"
            aria-label="Toggle menu"
          >
            {mobileMenu ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          <h1 className="text-lg font-bold text-gray-900 whitespace-nowrap hidden sm:block">CRM</h1>
          <div className="hidden sm:block flex-1">
            <GlobalSearch />
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center">
              <User className="w-4 h-4 text-blue-600" />
            </div>
            <div className="hidden sm:block">
              <p className="font-medium text-gray-900 text-sm leading-tight">{user?.name || user?.email}</p>
              <p className="text-xs text-gray-500 capitalize">{user?.role?.replace('_', ' ')}</p>
            </div>
          </div>
          <button
            onClick={() => setShowLogout(true)}
            className="p-2 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors"
            title="Logout"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Mobile menu */}
      {mobileMenu && (
        <div className="md:hidden border-b border-gray-200 bg-white px-4 py-3 space-y-2">
          <div className="mb-3">
            <GlobalSearch />
          </div>
          {mobileNavItems.map(({ to, label }) => (
            <NavLink
              key={to}
              to={to}
              onClick={() => setMobileMenu(false)}
              className={({ isActive }) =>
                `block px-3 py-2 rounded-lg text-sm font-medium ${
                  isActive ? 'bg-blue-50 text-blue-700' : 'text-gray-600 hover:bg-gray-100'
                }`
              }
            >
              {label}
            </NavLink>
          ))}
        </div>
      )}

      {/* Logout confirmation */}
      <ConfirmDialog
        isOpen={showLogout}
        onClose={() => setShowLogout(false)}
        onConfirm={handleLogout}
        title="Logout"
        message="Are you sure you want to logout?"
        variant="info"
      />
    </>
  );
}
