import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Lock, Package, Sprout, Mail, Layers } from 'lucide-react';
import { CATEGORIES, MainCategorySlug, ProductItem, ProductTypeTag } from '../data/catalog';
import { OrderRecord } from './AccountCheckoutWishlist';

interface InquiryRecord {
  id: string;
  name: string;
  email: string;
  phone: string;
  message: string;
  createdAt: string;
}

interface AdminDashboardProps {
  products: ProductItem[];
  onRefreshProducts: () => void;
  adminToken: string | null;
  onAdminToken: (token: string | null) => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  products,
  onRefreshProducts,
  adminToken,
  onAdminToken,
}) => {
  const [statusLoading, setStatusLoading] = useState(true);
  const [requiresClaim, setRequiresClaim] = useState(false);
  const [passcode, setPasscode] = useState('');
  const [authError, setAuthError] = useState('');
  const [activeTab, setActiveTab] = useState<'inventory' | 'categories' | 'orders' | 'inquiries'>('inventory');

  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [inquiries, setInquiries] = useState<InquiryRecord[]>([]);

  const [newName, setNewName] = useState('');
  const [newCategory, setNewCategory] = useState<MainCategorySlug>('seeds');
  const [newSubcategory, setNewSubcategory] = useState('Vegetable seeds');
  const [newType, setNewType] = useState<ProductTypeTag>('Organic');
  const [newOrigin, setNewOrigin] = useState('Dharmabad, Maharashtra');
  const [newPrice, setNewPrice] = useState('250');
  const [newMrp, setNewMrp] = useState('320');
  const [newStock, setNewStock] = useState('50');
  const [newUnit, setNewUnit] = useState('1 Pack');
  const [newDesc, setNewDesc] = useState('');
  const [actionMsg, setActionMsg] = useState('');

  useEffect(() => {
    fetch('/api/admin/status')
      .then((r) => r.json())
      .then((data) => {
        setRequiresClaim(Boolean(data?.requiresClaim));
      })
      .catch(() => {})
      .finally(() => setStatusLoading(false));
  }, []);

  const fetchAdminData = async (token: string) => {
    try {
      const [ordRes, inqRes] = await Promise.all([
        fetch('/api/orders', { headers: { Authorization: `Bearer ${token}` } }),
        fetch('/api/contact', { headers: { Authorization: `Bearer ${token}` } }),
      ]);
      if (ordRes.ok) setOrders(await ordRes.json());
      if (inqRes.ok) setInquiries(await inqRes.json());
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    if (adminToken) {
      fetchAdminData(adminToken);
    }
  }, [adminToken]);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    try {
      const endpoint = requiresClaim ? '/api/admin/claim' : '/api/admin/login';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Authentication failed.');
      onAdminToken(data.token);
      setRequiresClaim(false);
      setPasscode('');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Unable to sign in.');
    }
  };

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminToken) return;
    setActionMsg('');
    try {
      const res = await fetch('/api/products', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({
          name: newName,
          category: newCategory,
          subcategory: newSubcategory,
          productType: newType,
          origin: newOrigin,
          price: Number(newPrice),
          originalPrice: Number(newMrp),
          stock: Number(newStock),
          unit: newUnit,
          shortDescription: newDesc,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to add product.');
      setNewName('');
      setNewDesc('');
      setActionMsg(`Added "${data.name}" to catalog.`);
      onRefreshProducts();
    } catch (err) {
      setActionMsg(err instanceof Error ? err.message : 'Error adding product.');
    }
  };

  const handleAdjustStock = async (product: ProductItem, delta: number) => {
    if (!adminToken) return;
    const nextStock = Math.max(0, product.stock + delta);
    await fetch(`/api/products/${product.id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({ stock: nextStock }),
    });
    onRefreshProducts();
  };

  const handleDeleteProduct = async (id: string) => {
    if (!adminToken) return;
    await fetch(`/api/products/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    onRefreshProducts();
  };

  const handleOrderStatusChange = async (orderId: string, orderStatus: OrderRecord['orderStatus']) => {
    if (!adminToken) return;
    const res = await fetch(`/api/orders/${orderId}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({ orderStatus }),
    });
    if (res.ok && adminToken) {
      fetchAdminData(adminToken);
    }
  };

  if (statusLoading) {
    return (
      <div className="max-w-lg mx-auto px-4 py-20 text-center text-sm text-[#A7D3AD]">
        Checking admin studio access...
      </div>
    );
  }

  if (!adminToken) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 sm:py-24">
        <div className="bg-[#123D2A]/62 backdrop-blur-md border border-[#9FD1A6]/22 rounded-2xl p-6 sm:p-8">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#D7A84B]">
            <Lock className="w-4 h-4" />
            <span>KISAN Operations Portal</span>
          </div>
          <h1 className="mt-2 font-display text-3xl font-semibold text-[#EFF7F0]">
            {requiresClaim ? 'Set Initial Admin Passcode' : 'Admin Sign In'}
          </h1>
          <p className="mt-2 text-xs text-[#CBE5CE]/82 leading-relaxed">
            {requiresClaim
              ? 'First-run setup: choose a passcode (min 6 characters) to claim ownership of the KISAN Admin Dashboard.'
              : 'Enter your server-verified admin passcode to manage products, categories, orders, and inventory.'}
          </p>

          {authError && (
            <div className="mt-4 p-3 bg-[#795438]/30 border border-[#D7A84B]/40 rounded-md text-xs text-[#F5D791]">
              {authError}
            </div>
          )}

          <form onSubmit={handleAuthSubmit} className="mt-6 space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#A7D3AD] mb-1">
                {requiresClaim ? 'Create Admin Passcode' : 'Admin Passcode'}
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                placeholder="Minimum 6 characters"
                className="w-full min-h-[42px] px-3.5 text-sm bg-[#0C291C]/75 border border-[#9FD1A6]/25 rounded-md text-[#EFF7F0]"
              />
            </div>

            <button
              type="submit"
              className="w-full min-h-[44px] bg-[#4F8A45] text-[#EFF7F0] hover:bg-[#5EA152] text-xs font-semibold uppercase tracking-wider rounded-md cursor-pointer"
            >
              {requiresClaim ? 'Claim Admin Access' : 'Unlock Dashboard'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-[#9FD1A6]/18">
        <div>
          <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[#D7A84B]">
            KISAN Store Operations
          </p>
          <h1 className="mt-1 font-display text-4xl font-semibold text-[#EFF7F0]">Admin Dashboard</h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 p-1 bg-[#0C291C]/75 border border-[#9FD1A6]/18 rounded-lg">
            {[
              { id: 'inventory', label: 'Products & Inventory', icon: Sprout },
              { id: 'categories', label: 'Categories', icon: Layers },
              { id: 'orders', label: `Orders (${orders.length})`, icon: Package },
              { id: 'inquiries', label: `Inquiries (${inquiries.length})`, icon: Mail },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id as typeof activeTab)}
                className={`min-h-[38px] px-3.5 py-1.5 text-xs font-semibold rounded-md cursor-pointer whitespace-nowrap ${
                  activeTab === t.id ? 'bg-[#4F8A45] text-[#EFF7F0]' : 'text-[#CBE5CE]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => onAdminToken(null)}
            className="min-h-[38px] px-3.5 py-1.5 text-xs font-medium border border-[#9FD1A6]/25 text-[#EFF7F0] rounded-md hover:bg-[#195037]/70 cursor-pointer"
          >
            Lock Admin
          </button>
        </div>
      </div>

      {/* Tab 1: Products & Inventory */}
      {activeTab === 'inventory' && (
        <div className="mt-8 space-y-8">
          <form
            onSubmit={handleCreateProduct}
            className="bg-[#123D2A]/55 backdrop-blur-md border border-[#9FD1A6]/20 rounded-2xl p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-2xl font-semibold text-[#EFF7F0]">Add New Product</h2>
              {actionMsg && <span className="text-xs font-medium text-[#8EE082]">{actionMsg}</span>}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <input
                type="text"
                required
                placeholder="Product Name"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                className="min-h-[40px] px-3 text-sm bg-[#0C291C]/75 border border-[#9FD1A6]/25 rounded-md text-[#EFF7F0] placeholder:text-[#A7D3AD]/50"
              />
              <select
                value={newCategory}
                onChange={(e) => {
                  const slug = e.target.value as MainCategorySlug;
                  setNewCategory(slug);
                  const cat = CATEGORIES.find((c) => c.slug === slug);
                  if (cat) setNewSubcategory(cat.subcategories[0]);
                }}
                className="min-h-[40px] px-3 text-sm bg-[#0C291C]/80 border border-[#9FD1A6]/25 rounded-md text-[#EFF7F0]"
              >
                {CATEGORIES.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.name}
                  </option>
                ))}
              </select>
              <select
                value={newSubcategory}
                onChange={(e) => setNewSubcategory(e.target.value)}
                className="min-h-[40px] px-3 text-sm bg-[#0C291C]/80 border border-[#9FD1A6]/25 rounded-md text-[#EFF7F0]"
              >
                {(CATEGORIES.find((c) => c.slug === newCategory)?.subcategories || []).map((sub) => (
                  <option key={sub} value={sub}>
                    {sub}
                  </option>
                ))}
              </select>
              <select
                value={newType}
                onChange={(e) => setNewType(e.target.value as ProductTypeTag)}
                className="min-h-[40px] px-3 text-sm bg-[#0C291C]/80 border border-[#9FD1A6]/25 rounded-md text-[#EFF7F0]"
              >
                {['Organic', 'Hybrid', 'Heirloom', 'Nursery Live', 'Fresh Harvest', 'Bio-Input', 'Field Crop'].map(
                  (t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  )
                )}
              </select>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
              <input
                type="number"
                required
                min={1}
                placeholder="Price (₹)"
                value={newPrice}
                onChange={(e) => setNewPrice(e.target.value)}
                className="min-h-[40px] px-3 text-sm bg-[#0C291C]/75 border border-[#9FD1A6]/25 rounded-md text-[#EFF7F0] tabular-nums"
              />
              <input
                type="number"
                min={0}
                placeholder="MRP (₹)"
                value={newMrp}
                onChange={(e) => setNewMrp(e.target.value)}
                className="min-h-[40px] px-3 text-sm bg-[#0C291C]/75 border border-[#9FD1A6]/25 rounded-md text-[#EFF7F0] tabular-nums"
              />
              <input
                type="number"
                required
                min={0}
                placeholder="Stock Qty"
                value={newStock}
                onChange={(e) => setNewStock(e.target.value)}
                className="min-h-[40px] px-3 text-sm bg-[#0C291C]/75 border border-[#9FD1A6]/25 rounded-md text-[#EFF7F0] tabular-nums"
              />
              <input
                type="text"
                placeholder="Unit (e.g. 5 kg)"
                value={newUnit}
                onChange={(e) => setNewUnit(e.target.value)}
                className="min-h-[40px] px-3 text-sm bg-[#0C291C]/75 border border-[#9FD1A6]/25 rounded-md text-[#EFF7F0]"
              />
              <input
                type="text"
                placeholder="Origin District"
                value={newOrigin}
                onChange={(e) => setNewOrigin(e.target.value)}
                className="min-h-[40px] px-3 text-sm bg-[#0C291C]/75 border border-[#9FD1A6]/25 rounded-md text-[#EFF7F0]"
              />
            </div>

            <div className="flex flex-col sm:flex-row gap-4">
              <input
                type="text"
                placeholder="Short description..."
                value={newDesc}
                onChange={(e) => setNewDesc(e.target.value)}
                className="flex-1 min-h-[40px] px-3 text-sm bg-[#0C291C]/75 border border-[#9FD1A6]/25 rounded-md text-[#EFF7F0] placeholder:text-[#A7D3AD]/50"
              />
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 min-h-[40px] px-5 bg-[#4F8A45] text-[#EFF7F0] hover:bg-[#5EA152] text-xs font-semibold uppercase tracking-wider rounded-md cursor-pointer whitespace-nowrap"
              >
                <Plus className="w-4 h-4" />
                <span>Add Product</span>
              </button>
            </div>
          </form>

          {/* Inventory Table */}
          <div className="bg-[#123D2A]/55 backdrop-blur-md border border-[#9FD1A6]/20 rounded-2xl overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-[#9FD1A6]/18 text-[11px] uppercase tracking-wider text-[#A7D3AD]">
                  <th className="py-3.5 px-4">Product</th>
                  <th className="py-3.5 px-4">Category</th>
                  <th className="py-3.5 px-4">Origin</th>
                  <th className="py-3.5 px-4">Price</th>
                  <th className="py-3.5 px-4">Stock</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#9FD1A6]/12">
                {products.map((p) => (
                  <tr key={p.id} className="hover:bg-[#195037]/45">
                    <td className="py-3.5 px-4 font-medium text-[#EFF7F0]">{p.name}</td>
                    <td className="py-3.5 px-4 text-xs text-[#A7D3AD]">
                      {p.category} · {p.subcategory}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-[#CBE5CE]/80">{p.origin}</td>
                    <td className="py-3.5 px-4 font-semibold text-[#F2F8F3] tabular-nums">₹{p.price}</td>
                    <td className="py-3.5 px-4 tabular-nums">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleAdjustStock(p, -5)}
                          className="w-7 h-7 border border-[#9FD1A6]/25 bg-[#0C291C]/70 text-[#EFF7F0] rounded text-xs hover:bg-[#195037] cursor-pointer"
                        >
                          −5
                        </button>
                        <span className={`font-semibold w-10 text-center ${p.stock === 0 ? 'text-[#D7A84B]' : 'text-[#EFF7F0]'}`}>
                          {p.stock}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleAdjustStock(p, 10)}
                          className="w-7 h-7 border border-[#9FD1A6]/25 bg-[#0C291C]/70 text-[#EFF7F0] rounded text-xs hover:bg-[#195037] cursor-pointer"
                        >
                          +10
                        </button>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        type="button"
                        aria-label={`Delete ${p.name}`}
                        onClick={() => handleDeleteProduct(p.id)}
                        className="p-2 text-[#A7D3AD] hover:text-[#D7A84B] cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 2: Categories Overview */}
      {activeTab === 'categories' && (
        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {CATEGORIES.map((c) => {
            const count = products.filter((p) => p.category === c.slug).length;
            const totalStock = products
              .filter((p) => p.category === c.slug)
              .reduce((acc, p) => acc + p.stock, 0);
            return (
              <div key={c.slug} className="p-6 bg-[#123D2A]/55 backdrop-blur-md border border-[#9FD1A6]/20 rounded-2xl">
                <div className="flex justify-between items-baseline">
                  <h3 className="font-display text-2xl font-semibold text-[#EFF7F0]">{c.name}</h3>
                  <span className="text-xs font-semibold text-[#8EE082] tabular-nums">{count} products</span>
                </div>
                <p className="text-xs text-[#D7A84B] mt-1 tabular-nums">{totalStock} total units in stock</p>
                <p className="mt-3 text-xs text-[#CBE5CE]/85 leading-relaxed">
                  {c.subcategories.join(' · ')}
                </p>
              </div>
            );
          })}
        </div>
      )}

      {/* Tab 3: Orders */}
      {activeTab === 'orders' && (
        <div className="mt-8 space-y-4">
          {orders.length === 0 ? (
            <div className="p-10 bg-[#123D2A]/55 backdrop-blur-md border border-[#9FD1A6]/20 rounded-2xl text-center text-sm text-[#A7D3AD]">
              No customer orders have been submitted yet.
            </div>
          ) : (
            orders.map((order) => (
              <div key={order.id} className="p-6 bg-[#123D2A]/55 backdrop-blur-md border border-[#9FD1A6]/20 rounded-2xl">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <div className="font-semibold text-[#EFF7F0] tabular-nums">
                      {order.id} · {order.customerName} ({order.customerPhone})
                    </div>
                    <div className="text-xs text-[#A7D3AD]">
                      {order.shippingAddress.street}, {order.shippingAddress.city}, {order.shippingAddress.state} —{' '}
                      {order.shippingAddress.pincode}
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="text-sm font-bold text-[#F2F8F3] tabular-nums">₹{order.totalAmount.toLocaleString('en-IN')}</span>
                    <span className="text-xs text-[#8EE082] font-medium">{order.paymentStatus}</span>
                    <select
                      value={order.orderStatus}
                      onChange={(e) =>
                        handleOrderStatusChange(order.id, e.target.value as OrderRecord['orderStatus'])
                      }
                      className="min-h-[36px] px-2.5 text-xs bg-[#0C291C]/80 border border-[#9FD1A6]/25 rounded-md text-[#EFF7F0]"
                    >
                      {['Pending', 'Confirmed', 'Packed', 'Dispatched', 'Delivered'].map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Tab 4: Customer Inquiries */}
      {activeTab === 'inquiries' && (
        <div className="mt-8 space-y-4">
          {inquiries.length === 0 ? (
            <div className="p-10 bg-[#123D2A]/55 backdrop-blur-md border border-[#9FD1A6]/20 rounded-2xl text-center text-sm text-[#A7D3AD]">
              No contact form messages yet.
            </div>
          ) : (
            inquiries.map((inq) => (
              <div key={inq.id} className="p-6 bg-[#123D2A]/55 backdrop-blur-md border border-[#9FD1A6]/20 rounded-2xl">
                <div className="flex justify-between text-xs text-[#A7D3AD]">
                  <span>
                    {inq.name} · {inq.email} {inq.phone ? `· ${inq.phone}` : ''}
                  </span>
                  <span>{new Date(inq.createdAt).toLocaleString('en-IN')}</span>
                </div>
                <p className="mt-2 text-sm text-[#EFF7F0]">{inq.message}</p>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};
