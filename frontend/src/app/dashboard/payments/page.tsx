'use client';
import { useState } from 'react';
import { useQuery, useMutation } from '@apollo/client';
import { MY_PAYMENT_METHODS, ADD_PAYMENT_METHOD, UPDATE_PAYMENT_METHOD, DELETE_PAYMENT_METHOD } from '../../../lib/queries';
import { useAuth } from '../../../lib/auth-context';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

const typeIcons: Record<string, string> = {
  CREDIT_CARD: '💳',
  DEBIT_CARD: '🏧',
  UPI: '📱',
  WALLET: '👛',
};

export default function PaymentsPage() {
  const { user } = useAuth();
  const router = useRouter();
  const { data, loading, refetch } = useQuery(MY_PAYMENT_METHODS, { fetchPolicy: 'network-only' });
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState({ type: 'CREDIT_CARD', label: '', last4: '', isDefault: false });

  const [addPM] = useMutation(ADD_PAYMENT_METHOD, { onCompleted: () => { refetch(); setShowForm(false); resetForm(); } });
  const [updatePM] = useMutation(UPDATE_PAYMENT_METHOD, { onCompleted: () => { refetch(); setEditingId(null); } });
  const [deletePM] = useMutation(DELETE_PAYMENT_METHOD, { onCompleted: () => refetch() });

  useEffect(() => {
    if (user && user.role !== 'ADMIN') {
      router.replace('/dashboard');
    }
  }, [user, router]);

  const resetForm = () => setForm({ type: 'CREDIT_CARD', label: '', last4: '', isDefault: false });

  const handleAdd = () => {
    addPM({ variables: { input: { type: form.type, label: form.label, last4: form.last4 || null, isDefault: form.isDefault } } });
  };

  const handleUpdate = (id: number, updates: any) => {
    updatePM({ variables: { id, input: updates } });
  };

  if (loading) return (
    <div className="flex items-center justify-center py-20">
      <div className="text-center">
        <div className="text-5xl mb-4">💳</div>
        <p className="text-gray-400">Loading payment methods...</p>
      </div>
    </div>
  );

  const methods = data?.myPaymentMethods || [];

  return (
    <div>
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Payment Methods</h1>
          <p className="text-gray-500 mt-1">Admin only — manage your payment options</p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-orange-500 text-white px-4 py-2.5 rounded-xl font-semibold shadow-md hover:bg-orange-600 transition"
        >
          + Add Method
        </button>
      </div>

      {/* Add form */}
      {showForm && (
        <div className="bg-white rounded-2xl shadow-sm border border-orange-100 p-6 mb-6 animate-fade-in">
          <h3 className="font-bold text-gray-900 mb-4">New Payment Method</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-gray-600 block mb-1">Type</label>
              <select
                value={form.type}
                onChange={e => setForm({ ...form, type: e.target.value })}
                className="w-full border border-gray-200 rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-orange-300"
              >
                <option value="CREDIT_CARD">💳 Credit Card</option>
                <option value="DEBIT_CARD">🏧 Debit Card</option>
                <option value="UPI">📱 UPI</option>
                <option value="WALLET">👛 Wallet</option>
              </select>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-600 block mb-1">Label</label>
              <input
                value={form.label}
                onChange={e => setForm({ ...form, label: e.target.value })}
                placeholder="e.g. HDFC Credit Card"
                className="w-full border border-gray-200 rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-orange-300"
              />
            </div>
            {(form.type === 'CREDIT_CARD' || form.type === 'DEBIT_CARD') && (
              <div>
                <label className="text-sm font-medium text-gray-600 block mb-1">Last 4 Digits</label>
                <input
                  value={form.last4}
                  onChange={e => setForm({ ...form, last4: e.target.value.slice(0, 4) })}
                  placeholder="e.g. 4242"
                  maxLength={4}
                  className="w-full border border-gray-200 rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-orange-300"
                />
              </div>
            )}
            <div className="flex items-center gap-3 pt-4">
              <input
                type="checkbox"
                id="isDefault"
                checked={form.isDefault}
                onChange={e => setForm({ ...form, isDefault: e.target.checked })}
                className="w-4 h-4 accent-orange-500"
              />
              <label htmlFor="isDefault" className="text-sm font-medium text-gray-600">Set as default</label>
            </div>
          </div>
          <div className="flex gap-3 mt-5">
            <button
              onClick={handleAdd}
              disabled={!form.label}
              className="bg-orange-500 text-white px-5 py-2.5 rounded-xl font-semibold hover:bg-orange-600 transition disabled:opacity-60"
            >
              Add Method
            </button>
            <button
              onClick={() => { setShowForm(false); resetForm(); }}
              className="px-5 py-2.5 rounded-xl font-semibold text-gray-600 hover:bg-gray-100 transition"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {methods.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 text-center border border-gray-100">
          <div className="text-5xl mb-4">💳</div>
          <p className="text-gray-500">No payment methods added yet</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {methods.map((pm: any) => (
            <div key={pm.id} className={`bg-white rounded-2xl border p-5 shadow-sm ${pm.isDefault ? 'border-orange-200 bg-orange-50/30' : 'border-gray-100'}`}>
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="text-3xl">{typeIcons[pm.type] || '💳'}</div>
                  <div>
                    <div className="font-semibold text-gray-900">{pm.label}</div>
                    {pm.last4 && <div className="text-sm text-gray-500">••••{pm.last4}</div>}
                    <div className="text-xs text-gray-400 mt-0.5">{pm.type.replace('_', ' ')}</div>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-2">
                  {pm.isDefault && (
                    <span className="text-xs bg-orange-100 text-orange-700 px-2 py-0.5 rounded-full font-semibold">Default</span>
                  )}
                  <div className="flex gap-2">
                    {!pm.isDefault && (
                      <button
                        onClick={() => handleUpdate(pm.id, { isDefault: true })}
                        className="text-xs px-2 py-1 text-orange-600 hover:bg-orange-50 rounded-lg transition"
                      >
                        Set Default
                      </button>
                    )}
                    <button
                      onClick={() => deletePM({ variables: { id: pm.id } })}
                      className="text-xs px-2 py-1 text-red-500 hover:bg-red-50 rounded-lg transition"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
