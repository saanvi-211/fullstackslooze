'use client';
import { useQuery } from '@apollo/client';
import { MY_ORDERS } from '../../../lib/queries';
import { useAuth } from '../../../lib/auth-context';

const statusColors: Record<string, string> = {
  CONFIRMED: 'bg-blue-100 text-blue-700',
  PENDING: 'bg-yellow-100 text-yellow-700',
  DELIVERED: 'bg-green-100 text-green-700',
  CANCELLED: 'bg-red-100 text-red-700',
};

const statusIcons: Record<string, string> = {
  CONFIRMED: '✅',
  PENDING: '⏳',
  DELIVERED: '🎉',
  CANCELLED: '❌',
};

export default function OrdersPage() {
  const { user } = useAuth();
  const { data, loading } = useQuery(MY_ORDERS, { fetchPolicy: 'network-only' });

  if (loading) return (
    <div className="flex items-center justify-center py-20">
      <div className="text-center">
        <div className="text-5xl mb-4">📋</div>
        <p className="text-gray-400">Loading orders...</p>
      </div>
    </div>
  );

  const orders = data?.myOrders || [];
  const currency = user?.country === 'INDIA' ? '₹' : '$';

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">My Orders</h1>
        <p className="text-gray-500 mt-1">{orders.length} orders placed</p>
      </div>

      {orders.length === 0 ? (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-12 text-center">
          <div className="text-5xl mb-4">🛒</div>
          <h3 className="text-lg font-semibold text-gray-700">No orders yet</h3>
          <p className="text-gray-400 mt-1">Head to restaurants and place your first order!</p>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order: any) => (
            <div key={order.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 animate-fade-in">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <div className="font-bold text-gray-900 text-lg">{order.restaurant.name}</div>
                  <div className="text-sm text-gray-400 mt-0.5">{order.restaurant.cuisine}</div>
                  <div className="text-xs text-gray-300 mt-1">
                    Order #{order.id} · {new Date(order.createdAt).toLocaleString()}
                  </div>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <span className={`text-xs font-bold px-3 py-1 rounded-full ${statusColors[order.status]}`}>
                    {statusIcons[order.status]} {order.status}
                  </span>
                  <span className="font-bold text-orange-600">{currency}{order.totalAmount.toFixed(2)}</span>
                </div>
              </div>

              <div className="border-t pt-4">
                <div className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">Items</div>
                <div className="space-y-1">
                  {order.items.map((item: any) => (
                    <div key={item.id} className="flex justify-between text-sm">
                      <span className="text-gray-700">{item.menuItem.name} ×{item.quantity}</span>
                      <span className="text-gray-500">{currency}{item.price.toFixed(2)}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
