import React, { useState, useEffect } from 'react';
import { CheckCircle2, Heart, LogOut, ShieldCheck, Package, AlertCircle, Lock } from 'lucide-react';
import { ProductItem } from '../data/catalog';
import { CartEntry } from './CartDrawer';
import { ProductCard } from './ProductCard';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: 'customer' | 'admin';
}

export interface OrderRecord {
  id: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: {
    street: string;
    city: string;
    district: string;
    state: string;
    pincode: string;
  };
  items: {
    productId: string;
    name: string;
    variant: string;
    price: number;
    quantity: number;
  }[];
  subtotal: number;
  shippingFee: number;
  totalAmount: number;
  paymentMethod: 'razorpay' | 'cod';
  paymentStatus: 'Pending' | 'Paid' | 'Cash on Delivery';
  orderStatus: 'Pending' | 'Confirmed' | 'Packed' | 'Dispatched' | 'Delivered';
  razorpayPaymentId?: string;
  createdAt: string;
}

export const WishlistView: React.FC<{
  products: ProductItem[];
  wishlistIds: string[];
  onToggleWishlist: (id: string) => void;
  onAddToCart: (product: ProductItem, variant: string) => void;
  onViewDetails: (id: string) => void;
  onExploreShop: () => void;
}> = ({ products, wishlistIds, onToggleWishlist, onAddToCart, onViewDetails, onExploreShop }) => {
  const saved = products.filter((p) => wishlistIds.includes(p.id));

  return (
    <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
      <div className="mb-10">
        <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[#D7A84B]">
          Saved Collection
        </p>
        <h1 className="mt-2 font-display text-4xl sm:text-5xl font-semibold text-[#EFF7F0]">
          Your Wishlist
        </h1>
      </div>

      {saved.length === 0 ? (
        <div className="bg-[#123D2A]/55 backdrop-blur-md border border-[#9FD1A6]/20 rounded-2xl p-12 text-center">
          <Heart className="w-10 h-10 text-[#A7D3AD]/60 mx-auto mb-3" />
          <h2 className="font-display text-2xl text-[#EFF7F0]">No saved products yet</h2>
          <p className="mt-2 text-sm text-[#CBE5CE]/80">
            Tap the heart icon on any sapling, seed pack, or fertilizer to keep it here for your next planting season.
          </p>
          <button
            type="button"
            onClick={onExploreShop}
            className="mt-6 min-h-[42px] px-6 py-2.5 bg-[#4F8A45] text-[#EFF7F0] text-xs font-semibold uppercase tracking-wider rounded-md cursor-pointer"
          >
            Explore Catalog
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {saved.map((p) => (
            <ProductCard
              key={p.id}
              product={p}
              isWishlisted={true}
              onToggleWishlist={onToggleWishlist}
              onAddToCart={onAddToCart}
              onViewDetails={onViewDetails}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export const AccountView: React.FC<{
  user: AuthUser | null;
  authToken: string | null;
  onAuthSuccess: (token: string, user: AuthUser) => void;
  onLogout: () => void;
  onOpenAdmin: () => void;
}> = ({ user, authToken, onAuthSuccess, onLogout, onOpenAdmin }) => {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);

  useEffect(() => {
    if (!authToken || !user) return;
    setOrdersLoading(true);
    fetch('/api/orders/my', {
      headers: { Authorization: `Bearer ${authToken}` },
    })
      .then((r) => (r.ok ? r.json() : []))
      .then((data) => {
        if (Array.isArray(data)) setOrders(data);
      })
      .catch(() => {})
      .finally(() => setOrdersLoading(false));
  }, [authToken, user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const endpoint = mode === 'login' ? '/api/auth/login' : '/api/auth/register';
      const payload = mode === 'login' ? { email, password } : { name, email, phone, password };
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Authentication failed.');
      onAuthSuccess(data.token, data.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Request failed.');
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return (
      <div className="max-w-lg mx-auto px-4 py-14 sm:py-20">
        <div className="bg-[#123D2A]/62 backdrop-blur-md border border-[#9FD1A6]/22 rounded-2xl p-6 sm:p-8">
          <div className="flex items-center gap-2 p-1 bg-[#0B271B]/75 border border-[#9FD1A6]/18 rounded-lg mb-6">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError('');
              }}
              className={`flex-1 min-h-[38px] text-xs font-semibold rounded-md cursor-pointer ${
                mode === 'login' ? 'bg-[#4F8A45] text-[#EFF7F0]' : 'text-[#CBE5CE]'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setError('');
              }}
              className={`flex-1 min-h-[38px] text-xs font-semibold rounded-md cursor-pointer ${
                mode === 'register' ? 'bg-[#4F8A45] text-[#EFF7F0]' : 'text-[#CBE5CE]'
              }`}
            >
              Create Account
            </button>
          </div>

          <h1 className="font-display text-3xl font-semibold text-[#EFF7F0]">
            {mode === 'login' ? 'Welcome Back to KISAN' : 'Join the KISAN Collective'}
          </h1>
          <p className="mt-1.5 text-xs text-[#A7D3AD]">
            Manage deliveries, view past seed & farm orders, and save regional advisories.
          </p>

          {error && (
            <div className="mt-4 p-3 bg-[#795438]/30 border border-[#D7A84B]/40 rounded-md text-xs text-[#F5D791] font-medium">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {mode === 'register' && (
              <>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#A7D3AD] mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full min-h-[42px] px-3.5 text-sm bg-[#0C291C]/75 border border-[#9FD1A6]/25 rounded-md text-[#EFF7F0]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#A7D3AD] mb-1">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98XXX XXXXX"
                    className="w-full min-h-[42px] px-3.5 text-sm bg-[#0C291C]/75 border border-[#9FD1A6]/25 rounded-md text-[#EFF7F0] placeholder:text-[#A7D3AD]/50"
                  />
                </div>
              </>
            )}

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#A7D3AD] mb-1">
                Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full min-h-[42px] px-3.5 text-sm bg-[#0C291C]/75 border border-[#9FD1A6]/25 rounded-md text-[#EFF7F0]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#A7D3AD] mb-1">
                Password
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full min-h-[42px] px-3.5 text-sm bg-[#0C291C]/75 border border-[#9FD1A6]/25 rounded-md text-[#EFF7F0]"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full min-h-[44px] bg-[#4F8A45] text-[#EFF7F0] hover:bg-[#5EA152] text-xs font-semibold uppercase tracking-wider rounded-md cursor-pointer disabled:opacity-50"
            >
              {loading ? 'Please wait...' : mode === 'login' ? 'Sign In' : 'Create Account'}
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-[#9FD1A6]/18 flex items-center justify-between text-xs">
            <span className="text-[#A7D3AD]">Store Administrator?</span>
            <button
              type="button"
              onClick={onOpenAdmin}
              className="font-semibold text-[#D7A84B] underline underline-offset-4 cursor-pointer"
            >
              Open Admin Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-8 border-b border-[#9FD1A6]/18">
        <div>
          <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[#D7A84B]">
            KISAN Grower Account
          </p>
          <h1 className="mt-1 font-display text-4xl font-semibold text-[#EFF7F0]">{user.name}</h1>
          <p className="text-sm text-[#A7D3AD]">{user.email}</p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onOpenAdmin}
            className="min-h-[40px] px-4 py-2 text-xs font-semibold border border-[#9FD1A6]/28 text-[#EFF7F0] rounded-md hover:bg-[#195037]/70 cursor-pointer"
          >
            Admin Dashboard
          </button>
          <button
            type="button"
            onClick={onLogout}
            className="inline-flex items-center gap-2 min-h-[40px] px-4 py-2 text-xs font-semibold bg-[#4F8A45] text-[#EFF7F0] rounded-md cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {/* Order History */}
      <div className="mt-10">
        <h2 className="font-display text-3xl font-semibold text-[#EFF7F0] mb-6">Order History</h2>

        {ordersLoading ? (
          <p className="text-sm text-[#A7D3AD]">Loading your orders...</p>
        ) : orders.length === 0 ? (
          <div className="bg-[#123D2A]/55 backdrop-blur-md border border-[#9FD1A6]/20 rounded-2xl p-10 text-center">
            <Package className="w-9 h-9 text-[#A7D3AD]/60 mx-auto mb-2" />
            <p className="font-display text-2xl text-[#EFF7F0]">No orders placed yet</p>
            <p className="mt-1 text-xs text-[#CBE5CE]/80">
              Orders placed while signed in appear here with live dispatch updates.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <div key={order.id} className="bg-[#123D2A]/55 backdrop-blur-md border border-[#9FD1A6]/20 rounded-2xl p-6">
                <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#9FD1A6]/15">
                  <div>
                    <span className="text-xs font-semibold uppercase tracking-wider text-[#D7A84B] tabular-nums">
                      Order {order.id}
                    </span>
                    <div className="text-xs text-[#A7D3AD] mt-0.5">
                      {new Date(order.createdAt).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </div>
                  </div>
                  <div className="flex items-center gap-4 text-xs font-semibold">
                    <span className="text-[#8EE082]">Payment: {order.paymentStatus}</span>
                    <span className="text-[#EFF7F0]">Status: {order.orderStatus}</span>
                    <span className="text-base font-bold text-[#F2F8F3] tabular-nums">
                      ₹{order.totalAmount.toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  <div className="space-y-1">
                    {order.items.map((item, i) => (
                      <div key={i} className="flex justify-between text-[#EFF7F0]">
                        <span>
                          {item.name} ({item.variant}) × {item.quantity}
                        </span>
                        <span className="tabular-nums font-medium">
                          ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                        </span>
                      </div>
                    ))}
                  </div>
                  <div className="text-[#CBE5CE]/85 md:text-right">
                    <div>
                      Deliver to: {order.shippingAddress.street}, {order.shippingAddress.city},{' '}
                      {order.shippingAddress.district}
                    </div>
                    <div>
                      {order.shippingAddress.state} — {order.shippingAddress.pincode}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

interface RazorpayCheckoutResponse {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
    };
  }
}

function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export const CheckoutView: React.FC<{
  items: CartEntry[];
  products: ProductItem[];
  user: AuthUser | null;
  authToken: string | null;
  onOrderSuccess: (order: OrderRecord) => void;
  onBackToShop: () => void;
}> = ({ items, products, user, authToken, onOrderSuccess, onBackToShop }) => {
  const [customerName, setCustomerName] = useState(user?.name || '');
  const [customerEmail, setCustomerEmail] = useState(user?.email || '');
  const [customerPhone, setCustomerPhone] = useState(user?.phone || '');
  const [street, setStreet] = useState('');
  const [city, setCity] = useState('');
  const [district, setDistrict] = useState('Nanded');
  const [stateName, setStateName] = useState('Maharashtra');
  const [pincode, setPincode] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'cod' | 'razorpay'>('cod');
  const [razorpayConfigured, setRazorpayConfigured] = useState<boolean>(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(null);

  useEffect(() => {
    fetch('/api/payments/razorpay/config')
      .then((r) => r.json())
      .then((data) => {
        setRazorpayConfigured(Boolean(data?.configured));
      })
      .catch(() => setRazorpayConfigured(false));
  }, []);

  const resolved = items
    .map((entry) => {
      const product = products.find((p) => p.id === entry.productId);
      return product ? { ...entry, product } : null;
    })
    .filter((x): x is CartEntry & { product: ProductItem } => x !== null);

  const subtotal = resolved.reduce((acc, item) => acc + item.product.price * item.quantity, 0);
  const shippingFee = subtotal === 0 ? 0 : subtotal >= 999 ? 0 : 79;
  const total = subtotal + shippingFee;

  const submitFinalOrder = async (rzpDetails?: RazorpayCheckoutResponse) => {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (authToken) headers.Authorization = `Bearer ${authToken}`;

    const res = await fetch('/api/orders', {
      method: 'POST',
      headers,
      body: JSON.stringify({
        customerName,
        customerEmail,
        customerPhone,
        shippingAddress: { street, city, district, state: stateName, pincode },
        paymentMethod: rzpDetails ? 'razorpay' : 'cod',
        razorpayOrderId: rzpDetails?.razorpay_order_id,
        razorpayPaymentId: rzpDetails?.razorpay_payment_id,
        razorpaySignature: rzpDetails?.razorpay_signature,
        items: resolved.map((i) => ({
          productId: i.product.id,
          variant: i.variant,
          quantity: i.quantity,
        })),
      }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Could not place order.');
    setConfirmedOrder(data);
    onOrderSuccess(data);
  };

  const handleCheckoutSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (resolved.length === 0) {
      setError('Your basket is empty.');
      return;
    }

    setSubmitting(true);
    try {
      if (paymentMethod === 'cod') {
        await submitFinalOrder();
        setSubmitting(false);
        return;
      }

      if (!razorpayConfigured) {
        throw new Error(
          'Razorpay API credentials (RAZORPAY_KEY_ID & RAZORPAY_KEY_SECRET) are not configured yet. Please select Cash on Delivery or configure Secrets.'
        );
      }

      const orderRes = await fetch('/api/payments/razorpay/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: resolved.map((i) => ({ productId: i.product.id, quantity: i.quantity })),
        }),
      });
      const orderData = await orderRes.json();
      if (!orderRes.ok) throw new Error(orderData.error || 'Unable to initiate Razorpay checkout.');

      const loaded = await loadRazorpayScript();
      if (!loaded || !window.Razorpay) {
        throw new Error('Failed to load Razorpay Checkout SDK.');
      }

      const rzp = new window.Razorpay({
        key: orderData.keyId,
        amount: orderData.amount,
        currency: orderData.currency,
        name: 'KISAN Marketplace',
        description: 'Agricultural Seeds, Saplings & Farm Supplies',
        order_id: orderData.razorpayOrderId,
        prefill: {
          name: customerName,
          email: customerEmail,
          contact: customerPhone,
        },
        theme: { color: '#123D2A' },
        handler: async (response: RazorpayCheckoutResponse) => {
          try {
            await submitFinalOrder(response);
          } catch (err) {
            setError(err instanceof Error ? err.message : 'Order verification failed.');
          } finally {
            setSubmitting(false);
          }
        },
        modal: {
          ondismiss: () => setSubmitting(false),
        },
      });
      rzp.open();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Checkout error.');
      setSubmitting(false);
    }
  };

  if (confirmedOrder) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16">
        <div className="bg-[#123D2A]/62 backdrop-blur-md border border-[#9FD1A6]/24 rounded-2xl p-8 text-center">
          <CheckCircle2 className="w-14 h-14 text-[#8EE082] mx-auto" />
          <p className="mt-4 text-xs font-semibold uppercase tracking-[0.2em] text-[#D7A84B]">
            Order Confirmed
          </p>
          <h1 className="mt-1 font-display text-4xl font-semibold text-[#EFF7F0]">
            Order {confirmedOrder.id}
          </h1>
          <p className="mt-2 text-sm text-[#CBE5CE]/88">
            Preparing dispatch from Mondhaa Rd, Dharmabad to {confirmedOrder.shippingAddress.city},{' '}
            {confirmedOrder.shippingAddress.state}.
          </p>

          <div className="mt-6 p-5 bg-[#0C291C]/75 border border-[#9FD1A6]/18 rounded-xl text-left space-y-2 text-xs">
            <div className="flex justify-between font-semibold text-[#EFF7F0]">
              <span>Payment Method</span>
              <span className="text-[#8EE082]">{confirmedOrder.paymentStatus}</span>
            </div>
            {confirmedOrder.razorpayPaymentId && (
              <div className="flex justify-between text-[#A7D3AD]">
                <span>Razorpay Payment ID</span>
                <span className="tabular-nums">{confirmedOrder.razorpayPaymentId}</span>
              </div>
            )}
            <div className="border-t border-[#9FD1A6]/15 pt-2 space-y-1 text-[#CBE5CE]">
              {confirmedOrder.items.map((it, idx) => (
                <div key={idx} className="flex justify-between">
                  <span>
                    {it.name} ({it.variant}) × {it.quantity}
                  </span>
                  <span className="tabular-nums">₹{(it.price * it.quantity).toLocaleString('en-IN')}</span>
                </div>
              ))}
            </div>
            <div className="border-t border-[#9FD1A6]/15 pt-2 flex justify-between text-sm font-bold text-[#F2F8F3] tabular-nums">
              <span>Total Amount</span>
              <span>₹{confirmedOrder.totalAmount.toLocaleString('en-IN')}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={onBackToShop}
            className="mt-8 min-h-[44px] px-7 py-3 bg-[#4F8A45] text-[#EFF7F0] hover:bg-[#5EA152] text-xs font-semibold uppercase tracking-wider rounded-md cursor-pointer"
          >
            Continue Shopping
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-18">
      <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#EFF7F0] mb-8">
        Farm-Gate Checkout
      </h1>

      {error && (
        <div className="mb-6 p-4 bg-[#795438]/30 border border-[#D7A84B]/40 rounded-xl flex items-start gap-3 text-sm text-[#F5D791]">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleCheckoutSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-[#123D2A]/55 backdrop-blur-md border border-[#9FD1A6]/22 rounded-2xl p-6 sm:p-8 space-y-4">
            <h2 className="font-display text-2xl font-semibold text-[#EFF7F0]">Delivery Address</h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#A7D3AD] mb-1">
                  Recipient Name *
                </label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full min-h-[42px] px-3.5 text-sm bg-[#0C291C]/75 border border-[#9FD1A6]/25 rounded-md text-[#EFF7F0]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#A7D3AD] mb-1">
                  Mobile Number *
                </label>
                <input
                  type="tel"
                  required
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="+91 98XXX XXXXX"
                  className="w-full min-h-[42px] px-3.5 text-sm bg-[#0C291C]/75 border border-[#9FD1A6]/25 rounded-md text-[#EFF7F0] placeholder:text-[#A7D3AD]/50"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#A7D3AD] mb-1">
                Email Address (for receipt)
              </label>
              <input
                type="email"
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
                className="w-full min-h-[42px] px-3.5 text-sm bg-[#0C291C]/75 border border-[#9FD1A6]/25 rounded-md text-[#EFF7F0]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#A7D3AD] mb-1">
                Farm / Street / House Address *
              </label>
              <input
                type="text"
                required
                value={street}
                onChange={(e) => setStreet(e.target.value)}
                placeholder="Mondhaa Rd, Village or Street"
                className="w-full min-h-[42px] px-3.5 text-sm bg-[#0C291C]/75 border border-[#9FD1A6]/25 rounded-md text-[#EFF7F0] placeholder:text-[#A7D3AD]/50"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#A7D3AD] mb-1">
                  City / Taluka *
                </label>
                <input
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="Dharmabad"
                  className="w-full min-h-[42px] px-3.5 text-sm bg-[#0C291C]/75 border border-[#9FD1A6]/25 rounded-md text-[#EFF7F0] placeholder:text-[#A7D3AD]/50"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#A7D3AD] mb-1">
                  District
                </label>
                <input
                  type="text"
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  className="w-full min-h-[42px] px-3.5 text-sm bg-[#0C291C]/75 border border-[#9FD1A6]/25 rounded-md text-[#EFF7F0]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#A7D3AD] mb-1">
                  PIN Code (6 digits) *
                </label>
                <input
                  type="text"
                  required
                  pattern="\d{6}"
                  maxLength={6}
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value)}
                  placeholder="431809"
                  className="w-full min-h-[42px] px-3.5 text-sm bg-[#0C291C]/75 border border-[#9FD1A6]/25 rounded-md text-[#EFF7F0] placeholder:text-[#A7D3AD]/50 tabular-nums"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#A7D3AD] mb-1">
                State
              </label>
              <input
                type="text"
                value={stateName}
                onChange={(e) => setStateName(e.target.value)}
                className="w-full min-h-[42px] px-3.5 text-sm bg-[#0C291C]/75 border border-[#9FD1A6]/25 rounded-md text-[#EFF7F0]"
              />
            </div>
          </div>

          <div className="bg-[#123D2A]/55 backdrop-blur-md border border-[#9FD1A6]/22 rounded-2xl p-6 sm:p-8 space-y-4">
            <h2 className="font-display text-2xl font-semibold text-[#EFF7F0]">Payment Method</h2>

            <label
              className={`flex items-start gap-3 p-4 rounded-xl border cursor-pointer transition-colors ${
                paymentMethod === 'cod'
                  ? 'border-[#D7A84B] bg-[#184E36]/75'
                  : 'border-[#9FD1A6]/20 bg-[#0C291C]/55'
              }`}
            >
              <input
                type="radio"
                name="paymentMethod"
                checked={paymentMethod === 'cod'}
                onChange={() => setPaymentMethod('cod')}
                className="mt-1 accent-[#D7A84B]"
              />
              <div>
                <div className="text-sm font-semibold text-[#EFF7F0]">
                  Cash on Delivery (COD) / Pay at Farm Gate
                </div>
                <p className="text-xs text-[#CBE5CE]/80 mt-0.5">
                  Pay in cash or UPI directly to the courier upon safe inspection of saplings and seeds.
                </p>
              </div>
            </label>

            <label
              className={`flex items-start gap-3 p-4 rounded-xl border cursor-pointer transition-colors ${
                paymentMethod === 'razorpay'
                  ? 'border-[#D7A84B] bg-[#184E36]/75'
                  : 'border-[#9FD1A6]/20 bg-[#0C291C]/55'
              }`}
            >
              <input
                type="radio"
                name="paymentMethod"
                checked={paymentMethod === 'razorpay'}
                onChange={() => setPaymentMethod('razorpay')}
                className="mt-1 accent-[#D7A84B]"
              />
              <div className="flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-[#EFF7F0]">
                    Razorpay Secure Online Payment (UPI, Cards, NetBanking)
                  </span>
                  <Lock className="w-4 h-4 text-[#8EE082] shrink-0" />
                </div>
                {razorpayConfigured ? (
                  <p className="text-xs text-[#8EE082] mt-0.5">
                    Live Razorpay gateway active with HMAC-SHA256 server signature verification.
                  </p>
                ) : (
                  <p className="text-xs text-[#CBE5CE]/78 mt-0.5">
                    Gateway ready for integration: add <code className="font-mono">RAZORPAY_KEY_ID</code> &{' '}
                    <code className="font-mono">RAZORPAY_KEY_SECRET</code> in environment secrets to enable live Razorpay transactions.
                  </p>
                )}
              </div>
            </label>
          </div>
        </div>

        {/* Right: Order Summary */}
        <div className="lg:col-span-5 bg-[#123D2A]/62 backdrop-blur-md border border-[#9FD1A6]/22 rounded-2xl p-6 sm:p-8 sticky top-24">
          <h2 className="font-display text-2xl font-semibold text-[#EFF7F0] mb-5">Order Summary</h2>

          <div className="space-y-3 pb-5 border-b border-[#9FD1A6]/18">
            {resolved.map(({ product, variant, quantity }) => (
              <div key={`${product.id}::${variant}`} className="flex justify-between text-sm gap-3">
                <div>
                  <div className="font-medium text-[#EFF7F0]">{product.name}</div>
                  <div className="text-xs text-[#A7D3AD]">
                    {variant} × {quantity}
                  </div>
                </div>
                <span className="font-semibold text-[#F2F8F3] tabular-nums shrink-0">
                  ₹{(product.price * quantity).toLocaleString('en-IN')}
                </span>
              </div>
            ))}
          </div>

          <div className="py-4 space-y-2 text-sm border-b border-[#9FD1A6]/18 tabular-nums">
            <div className="flex justify-between text-[#A7D3AD]">
              <span>Subtotal</span>
              <span>₹{subtotal.toLocaleString('en-IN')}</span>
            </div>
            <div className="flex justify-between text-[#A7D3AD]">
              <span>Delivery Charges</span>
              <span className={shippingFee === 0 ? 'text-[#8EE082] font-semibold' : ''}>
                {shippingFee === 0 ? 'FREE' : `₹${shippingFee}`}
              </span>
            </div>
          </div>

          <div className="pt-4 flex justify-between items-baseline text-lg font-bold text-[#F2F8F3] tabular-nums">
            <span>Total Payable</span>
            <span>₹{total.toLocaleString('en-IN')}</span>
          </div>

          <button
            type="submit"
            disabled={submitting || resolved.length === 0 || (paymentMethod === 'razorpay' && !razorpayConfigured)}
            className="w-full min-h-[48px] mt-6 px-6 py-3 bg-[#4F8A45] text-[#EFF7F0] hover:bg-[#5EA152] text-xs font-semibold uppercase tracking-wider rounded-md transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
          >
            {submitting
              ? 'Processing...'
              : paymentMethod === 'razorpay'
              ? razorpayConfigured
                ? `Pay ₹${total.toLocaleString('en-IN')} via Razorpay`
                : 'Configure Razorpay Keys to Pay Online'
              : `Confirm COD Order · ₹${total.toLocaleString('en-IN')}`}
          </button>

          <div className="mt-4 flex items-center gap-2 text-xs text-[#A7D3AD]">
            <ShieldCheck className="w-4 h-4 text-[#8EE082] shrink-0" />
            <span>Prices verified server-side prior to order confirmation.</span>
          </div>
        </div>
      </form>
    </div>
  );
};
