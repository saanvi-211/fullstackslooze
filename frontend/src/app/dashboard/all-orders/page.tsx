'use client';
import { useQuery, useMutation } from '@apollo/client';
import { ALL_ORDERS, CANCEL_ORDER } from '../../../lib/queries';
import { useAuth } from '../../../lib/auth-context';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

const statusColors: Record<string, string> = {
  CONFIRMED: 'bg-blue-100 text-blue-700',
  PENDING: 'bg-yellow-100 text-yellow-700',
  DELIVERED: 'bg-green-100 text-green-700',
  CANCELLED: 'bg-red-100 text-red-700',
};

export default function AllOrdersPage() {
  const { user } = useAuth();
  const router = useRouter();
  const { data, loading, refetch } = useQuery(ALL_ORDERS, { fetchPolicy: 'network-only' });
  const [cancelOrder, { loading: cancelling }] = useMutation(CANCEL_ORDER, {
    onCompleted: () => refetch(),
  });

  useEffect(() => {
    if (user && user.role === 'MEMBER') {
      router.replace('/dashboard');
    }
  }, [user, router]);

  if (loading) return (
    <div className="flex items-center justify-center py-20">
      <div className="text-center">
        <div className="text-5xl mb-4">📊</div>
        <p className="text-gray-400">Loading all orders...</p>
      </div>
    </div>
  );

  const orders = data?.allOrders || [];
  const currency = user?.country === 'INDIA' ? '₹' : '$';

  const stats = {
    total: orders.length,
    confirmed: orders.filter((o: any) => o.status === 'CONFIRMED').length,
    delivered: orders.filter((o: any) => o.status === 'DELIVERED').length,
    cancelled: orders.filter((o: any) => o.status === 'CANCELLED').length,
    revenue: orders.filter((o: any) => o.status !== 'CANCELLED').reduce((s: number, o: any) => s + o.totalAmount, 0),
  };

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">All Orders</h1>
        <p className="text-gray-500 mt-1">Country-scoped to {user?.country}</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Total Orders', value: stats.total, icon: '📋', color: 'bg-blue-50 text-blue-700' },
          { label: 'Confirmed', value: stats.confirmed, icon: '✅', color: 'bg-green-50 text-green-700' },
          { label: 'Cancelled', value: stats.cancelled, icon: '❌', color: 'bg-red-50 text-red-700' },
          { label: 'Revenue', value: `${currency}${stats.revenue.toFixed(0)}`, icon: '💰', color: 'bg-orange-50 text-orange-700' },
        ].map(stat => (
          <div key={stat.label} className={`rounded-2xl p-5 ${stat.color} border border-current border-opacity-20`}>
            <div className="text-2xl mb-1">{stat.icon}</div>
            <div className="text-2xl font-bold">{stat.value}</div>
            <div className="text-sm opacity-70">{stat.label}</div>
          </div>
        ))}
      </div>

      {orders.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 text-center border border-gray-100">
          <div className="text-5xl mb-4">📭</div>
          <p className="text-gray-400">No orders found for your country</p>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order: any) => (
            <div key={order.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-1">
                    <span className="font-bold text-gray-900">Order #{order.id}</span>
                    <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${statusColors[order.status]}`}>
                      {order.status}
                    </span>
                  </div>
                  <div className="text-sm text-gray-500">
                    👤 {order.user.name} ({order.user.email}) · 🏪 {order.restaurant.name}
                  </div>
                  <div className="text-xs text-gray-400 mt-1">{new Date(order.createdAt).toLocaleString()}</div>
                  <div className="mt-2 text-sm text-gray-600">
                    {order.items.map((i: any) => `${i.menuItem.name} ×${i.quantity}`).join(', ')}
                  </div>
                </div>
                <div className="flex flex-col items-end gap-2 ml-4">
                  <span className="font-bold text-orange-600 text-lg">{currency}{order.totalAmount.toFixed(2)}</span>
                  {order.status !== 'CANCELLED' && order.status !== 'DELIVERED' && (
                    <button
                      onClick={() => cancelOrder({ variables: { id: order.id } })}
                      disabled={cancelling}
                      className="text-xs px-3 py-1.5 bg-red-50 text-red-600 border border-red-200 rounded-xl hover:bg-red-100 transition font-medium disabled:opacity-60"
                    >
                      Cancel Order
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
