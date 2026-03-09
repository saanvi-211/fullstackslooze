'use client';
import { useState } from 'react';
import { useMutation } from '@apollo/client';
import { useRouter } from 'next/navigation';
import { LOGIN } from '../../lib/queries';
import { useAuth } from '../../lib/auth-context';

const demoAccounts = [
  { label: 'Admin India', email: 'admin@slooze.in', role: 'ADMIN', country: '🇮🇳' },
  { label: 'Admin USA', email: 'admin@slooze.us', role: 'ADMIN', country: '🇺🇸' },
  { label: 'Manager India', email: 'manager@slooze.in', role: 'MANAGER', country: '🇮🇳' },
  { label: 'Manager USA', email: 'manager@slooze.us', role: 'MANAGER', country: '🇺🇸' },
  { label: 'Member India', email: 'member@slooze.in', role: 'MEMBER', country: '🇮🇳' },
  { label: 'Member USA', email: 'member@slooze.us', role: 'MEMBER', country: '🇺🇸' },
];

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('password');
  const [error, setError] = useState('');
  const { login } = useAuth();
  const router = useRouter();
  const [doLogin, { loading }] = useMutation(LOGIN);

  const handleLogin = async (e?: React.FormEvent, prefillEmail?: string) => {
    e?.preventDefault();
    const loginEmail = prefillEmail || email;
    setError('');
    try {
      const { data } = await doLogin({ variables: { email: loginEmail, password } });
      login(data.login.token, data.login.user);
      router.push('/dashboard');
    } catch (err: any) {
      setError(err.message || 'Login failed');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-amber-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-orange-500 rounded-2xl mb-4 shadow-lg">
            <span className="text-3xl">🍽️</span>
          </div>
          <h1 className="text-3xl font-bold text-gray-900">Slooze Food</h1>
          <p className="text-gray-500 mt-1">Supply Chain meets Food Ordering</p>
        </div>

        {/* Login form */}
        <div className="bg-white rounded-2xl shadow-xl p-8 mb-6">
          <h2 className="text-xl font-semibold mb-6 text-gray-800">Sign In</h2>
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-transparent transition"
                placeholder="you@slooze.in"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-transparent transition"
                placeholder="password"
              />
            </div>
            {error && (
              <div className="bg-red-50 text-red-600 px-4 py-3 rounded-xl text-sm">{error}</div>
            )}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-orange-500 hover:bg-orange-600 text-white font-semibold py-3 rounded-xl transition-all disabled:opacity-60 shadow-md hover:shadow-lg"
            >
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>
        </div>

        {/* Demo accounts */}
        <div className="bg-white rounded-2xl shadow-xl p-6">
          <p className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-4">
            Quick Login — Demo Accounts
          </p>
          <div className="grid grid-cols-2 gap-2">
            {demoAccounts.map(acc => (
              <button
                key={acc.email}
                onClick={() => {
                  setEmail(acc.email);
                  setPassword('password');
                  handleLogin(undefined, acc.email);
                }}
                className="text-left px-3 py-2.5 rounded-xl border border-gray-100 hover:border-orange-200 hover:bg-orange-50 transition-all group"
              >
                <div className="flex items-center gap-2">
                  <span className="text-lg">{acc.country}</span>
                  <div>
                    <div className="text-xs font-semibold text-gray-700 group-hover:text-orange-700">{acc.label}</div>
                    <div className="text-xs text-gray-400">
                      {acc.role === 'ADMIN' ? '🔴' : acc.role === 'MANAGER' ? '🟡' : '🟢'} {acc.role}
                    </div>
                  </div>
                </div>
              </button>
            ))}
          </div>
          <p className="text-xs text-gray-400 mt-3 text-center">All passwords: <code className="bg-gray-100 px-1 rounded">password</code></p>
        </div>
      </div>
    </div>
  );
}
