'use client';
import { useAuth } from '../lib/auth-context';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

const roleColors = {
  ADMIN: 'bg-red-100 text-red-700',
  MANAGER: 'bg-yellow-100 text-yellow-700',
  MEMBER: 'bg-green-100 text-green-700',
};

export default function Navbar() {
  const { user, logout } = useAuth();
  const router = useRouter();

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  if (!user) return null;

  return (
    <nav className="bg-white border-b border-gray-100 sticky top-0 z-50 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-6">
            <Link href="/dashboard" className="flex items-center gap-2 font-bold text-lg text-gray-900">
              <span className="text-2xl">🍽️</span>
              <span>Slooze Food</span>
            </Link>
            <div className="hidden md:flex gap-1">
              <Link href="/dashboard" className="px-3 py-2 rounded-lg text-sm font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-50 transition">
                Restaurants
              </Link>
              <Link href="/dashboard/orders" className="px-3 py-2 rounded-lg text-sm font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-50 transition">
                Orders
              </Link>
              {(user.role === 'ADMIN' || user.role === 'MANAGER') && (
                <Link href="/dashboard/all-orders" className="px-3 py-2 rounded-lg text-sm font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-50 transition">
                  All Orders
                </Link>
              )}
              {user.role === 'ADMIN' && (
                <Link href="/dashboard/payments" className="px-3 py-2 rounded-lg text-sm font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-50 transition">
                  Payments
                </Link>
              )}
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-2">
              <span className="text-sm text-gray-600">{user.name}</span>
              <span className={`text-xs font-semibold px-2 py-1 rounded-full ${roleColors[user.role] || 'bg-gray-100 text-gray-700'}`}>
                {user.role}
              </span>
              <span className="text-xs px-2 py-1 rounded-full bg-gray-100 text-gray-600">
                {user.country === 'INDIA' ? '🇮🇳' : '🇺🇸'} {user.country}
              </span>
            </div>
            <button
              onClick={handleLogout}
              className="text-sm px-3 py-2 rounded-lg text-gray-600 hover:text-red-600 hover:bg-red-50 transition font-medium"
            >
              Sign Out
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}
