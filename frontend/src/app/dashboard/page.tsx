'use client';
import { useState } from 'react';
import { useQuery, useMutation } from '@apollo/client';
import { GET_RESTAURANTS, CREATE_ORDER, MY_PAYMENT_METHODS } from '../../lib/queries';
import { useAuth } from '../../lib/auth-context';

interface MenuItem {
  id: number;
  name: string;
  description: string;
  price: number;
  category: string;
}

interface Restaurant {
  id: number;
  name: string;
  cuisine: string;
  country: string;
  imageUrl: string;
  rating: number;
  menuItems: MenuItem[];
}

interface CartItem {
  menuItem: MenuItem;
  quantity: number;
}

export default function DashboardPage() {
  const { user } = useAuth();
  const { data, loading } = useQuery(GET_RESTAURANTS);
  const { data: paymentData } = useQuery(MY_PAYMENT_METHODS);
  const [selectedRestaurant, setSelectedRestaurant] = useState<Restaurant | null>(null);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [showCart, setShowCart] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState<number | null>(null);
  const [orderSuccess, setOrderSuccess] = useState(false);

  const canCheckout = user?.role === 'ADMIN' || user?.role === 'MANAGER';

  const [createOrder, { loading: ordering }] = useMutation(CREATE_ORDER, {
    onCompleted: () => {
      setOrderSuccess(true);
      setCart([]);
      setShowCart(false);
      setTimeout(() => setOrderSuccess(false), 3000);
    },
  });

  const addToCart = (item: MenuItem) => {
    setCart(prev => {
      const existing = prev.find(c => c.menuItem.id === item.id);
      if (existing) return prev.map(c => c.menuItem.id === item.id ? { ...c, quantity: c.quantity + 1 } : c);
      return [...prev, { menuItem: item, quantity: 1 }];
    });
  };

  const removeFromCart = (itemId: number) => {
    setCart(prev => prev.filter(c => c.menuItem.id !== itemId));
  };

  const cartTotal = cart.reduce((sum, c) => sum + c.menuItem.price * c.quantity, 0);
  const cartCount = cart.reduce((sum, c) => sum + c.quantity, 0);

  const handleCheckout = async () => {
    if (!selectedRestaurant || cart.length === 0) return;
    await createOrder({
      variables: {
        input: {
          restaurantId: selectedRestaurant.id,
          items: cart.map(c => ({ menuItemId: c.menuItem.id, quantity: c.quantity })),
          paymentId: selectedPayment,
        },
      },
    });
  };

  const groupByCategory = (items: MenuItem[]) => {
    return items.reduce((acc, item) => {
      if (!acc[item.category]) acc[item.category] = [];
      acc[item.category].push(item);
      return acc;
    }, {} as Record<string, MenuItem[]>);
  };

  if (loading) return (
    <div className="flex items-center justify-center py-20">
      <div className="text-center">
        <div className="text-5xl mb-4">🍽️</div>
        <p className="text-gray-400">Loading restaurants...</p>
      </div>
    </div>
  );

  const restaurants: Restaurant[] = data?.restaurants || [];

  return (
    <div>
      {/* Header */}
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            {user?.country === 'INDIA' ? '🇮🇳' : '🇺🇸'} Restaurants in {user?.country === 'INDIA' ? 'India' : 'America'}
          </h1>
          <p className="text-gray-500 mt-1">{restaurants.length} restaurants available for you</p>
        </div>
        {cart.length > 0 && (
          <button
            onClick={() => setShowCart(true)}
            className="flex items-center gap-2 bg-orange-500 text-white px-4 py-2.5 rounded-xl font-semibold shadow-md hover:bg-orange-600 transition"
          >
            🛒 Cart ({cartCount})
            <span className="bg-white text-orange-600 text-xs font-bold px-2 py-0.5 rounded-full">
              {user?.country === 'INDIA' ? '₹' : '$'}{cartTotal.toFixed(2)}
            </span>
          </button>
        )}
      </div>

      {orderSuccess && (
        <div className="mb-6 bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-xl flex items-center gap-2 animate-fade-in">
          ✅ Order placed successfully! Check your orders tab.
        </div>
      )}

      {/* Restaurant grid */}
      {!selectedRestaurant ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {restaurants.map((r) => (
            <div
              key={r.id}
              onClick={() => setSelectedRestaurant(r)}
              className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden cursor-pointer hover:shadow-md hover:border-orange-200 transition-all group"
            >
              <div className="h-48 bg-gradient-to-br from-orange-100 to-amber-100 flex items-center justify-center text-6xl relative overflow-hidden">
                {r.imageUrl ? (
                  <img src={r.imageUrl} alt={r.name} className="w-full h-full object-cover" />
                ) : (
                  <span>🍽️</span>
                )}
                <div className="absolute top-3 right-3 bg-white rounded-full px-2 py-1 text-sm font-semibold text-amber-600 shadow">
                  ⭐ {r.rating}
                </div>
              </div>
              <div className="p-5">
                <h3 className="font-bold text-gray-900 text-lg group-hover:text-orange-600 transition">{r.name}</h3>
                <p className="text-gray-500 text-sm mt-1">{r.cuisine}</p>
                <div className="flex items-center justify-between mt-3">
                  <span className="text-xs text-gray-400">{r.menuItems.length} items</span>
                  <span className="text-xs bg-orange-50 text-orange-600 px-2 py-1 rounded-full font-medium">View Menu →</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* Restaurant menu view */
        <div>
          <button
            onClick={() => { setSelectedRestaurant(null); setCart([]); }}
            className="mb-6 flex items-center gap-2 text-gray-600 hover:text-gray-900 transition font-medium"
          >
            ← Back to Restaurants
          </button>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Menu */}
            <div className="lg:col-span-2">
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden mb-4">
                <div className="h-40 bg-gradient-to-br from-orange-100 to-amber-100 relative">
                  {selectedRestaurant.imageUrl && (
                    <img src={selectedRestaurant.imageUrl} alt={selectedRestaurant.name} className="w-full h-full object-cover" />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent flex items-end p-5">
                    <div>
                      <h2 className="text-2xl font-bold text-white">{selectedRestaurant.name}</h2>
                      <p className="text-white/80 text-sm">{selectedRestaurant.cuisine} · ⭐ {selectedRestaurant.rating}</p>
                    </div>
                  </div>
                </div>
              </div>

              {Object.entries(groupByCategory(selectedRestaurant.menuItems)).map(([category, items]) => (
                <div key={category} className="mb-6">
                  <h3 className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-3">{category}</h3>
                  <div className="space-y-3">
                    {items.map((item) => {
                      const cartItem = cart.find(c => c.menuItem.id === item.id);
                      return (
                        <div key={item.id} className="bg-white rounded-xl border border-gray-100 p-4 flex items-center justify-between hover:border-orange-100 transition">
                          <div className="flex-1">
                            <div className="font-semibold text-gray-900">{item.name}</div>
                            <div className="text-sm text-gray-500 mt-0.5">{item.description}</div>
                            <div className="font-bold text-orange-600 mt-1">
                              {user?.country === 'INDIA' ? '₹' : '$'}{item.price}
                            </div>
                          </div>
                          <div className="ml-4">
                            {cartItem ? (
                              <div className="flex items-center gap-2">
                                <button
                                  onClick={() => cartItem.quantity === 1 ? removeFromCart(item.id) : setCart(prev => prev.map(c => c.menuItem.id === item.id ? { ...c, quantity: c.quantity - 1 } : c))}
                                  className="w-8 h-8 rounded-full bg-orange-100 text-orange-600 font-bold hover:bg-orange-200 transition flex items-center justify-center"
                                >−</button>
                                <span className="font-semibold w-4 text-center">{cartItem.quantity}</span>
                                <button
                                  onClick={() => addToCart(item)}
                                  className="w-8 h-8 rounded-full bg-orange-500 text-white font-bold hover:bg-orange-600 transition flex items-center justify-center"
                                >+</button>
                              </div>
                            ) : (
                              <button
                                onClick={() => addToCart(item)}
                                className="px-4 py-2 bg-orange-500 text-white text-sm font-semibold rounded-xl hover:bg-orange-600 transition shadow-sm"
                              >
                                Add
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            {/* Cart sidebar */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 sticky top-24">
                <h3 className="font-bold text-gray-900 text-lg mb-4">🛒 Your Order</h3>
                {cart.length === 0 ? (
                  <p className="text-gray-400 text-sm text-center py-6">Add items to get started</p>
                ) : (
                  <>
                    <div className="space-y-3 mb-4">
                      {cart.map(c => (
                        <div key={c.menuItem.id} className="flex items-center justify-between text-sm">
                          <div>
                            <span className="font-medium">{c.menuItem.name}</span>
                            <span className="text-gray-400 ml-1">×{c.quantity}</span>
                          </div>
                          <span className="font-semibold text-gray-900">
                            {user?.country === 'INDIA' ? '₹' : '$'}{(c.menuItem.price * c.quantity).toFixed(2)}
                          </span>
                        </div>
                      ))}
                    </div>
                    <div className="border-t pt-3 mb-4">
                      <div className="flex justify-between font-bold">
                        <span>Total</span>
                        <span className="text-orange-600">{user?.country === 'INDIA' ? '₹' : '$'}{cartTotal.toFixed(2)}</span>
                      </div>
                    </div>

                    {canCheckout ? (
                      <>
                        {paymentData?.myPaymentMethods?.length > 0 && (
                          <div className="mb-4">
                            <label className="text-xs font-medium text-gray-500 block mb-2">Payment Method</label>
                            <select
                              value={selectedPayment || ''}
                              onChange={e => setSelectedPayment(e.target.value ? Number(e.target.value) : null)}
                              className="w-full text-sm border border-gray-200 rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-orange-300"
                            >
                              <option value="">Select payment</option>
                              {paymentData.myPaymentMethods.map((pm: any) => (
                                <option key={pm.id} value={pm.id}>
                                  {pm.label} {pm.last4 ? `••••${pm.last4}` : ''}
                                </option>
                              ))}
                            </select>
                          </div>
                        )}
                        <button
                          onClick={handleCheckout}
                          disabled={ordering}
                          className="w-full bg-orange-500 hover:bg-orange-600 text-white font-bold py-3 rounded-xl transition shadow-md disabled:opacity-60"
                        >
                          {ordering ? 'Placing...' : 'Place Order'}
                        </button>
                      </>
                    ) : (
                      <div className="bg-amber-50 text-amber-700 text-sm p-3 rounded-xl text-center">
                        Members can add items but checkout requires a Manager or Admin
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
