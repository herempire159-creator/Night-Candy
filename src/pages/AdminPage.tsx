import React, { useEffect, useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';
import {
  Image as ImageIcon,
  LayoutDashboard,
  MessageSquare,
  Package,
  Plus,
  Shield,
  ShoppingBag,
  Tag,
  Trash2,
  Users,
  Edit3,
  X,
} from 'lucide-react';
import { SafeImage } from '../components/SafeImage.tsx';
import { useStore } from '../context/StoreContext.tsx';
import { authFetch } from '../lib/firebase.ts';
import {
  formatPrice,
  type BannerDTO,
  type CouponDTO,
  type OrderDTO,
  type ProductDTO,
} from '../shared/types.ts';

type AdminTab = 'overview' | 'products' | 'orders' | 'customers' | 'coupons' | 'reviews' | 'banners';

const PRESET_IMAGES = [
  '/src/assets/images/nc_night_bites_branded_1798364879053.jpg',
  '/src/assets/images/nc_night_bites_bar_1798364787431.jpg',
  '/src/assets/images/nc_prod_glide.jpg',
  '/src/assets/images/nc_prod_fresh.jpg',
  '/src/assets/images/nc_prod_touch.jpg',
  '/src/assets/images/nc_night_talk_branded_1798364853939.jpg',
  '/src/assets/images/nc_night_dice_branded_1798364831424.jpg',
  '/src/assets/images/nc_night_pulse_1798364790810.jpg',
  '/src/assets/images/nc_night_box_branded_1798364854067.jpg',
  '/src/assets/images/nc_night_box_1798364790235.jpg',
];

interface AnalyticsData {
  totalRevenueCents: number;
  totalOrders: number;
  pendingOrders: number;
  totalProducts: number;
  lowStockProducts: number;
  totalCustomers: number;
  newsletterCount: number;
  recentOrders: OrderDTO[];
  categoryBreakdown: Array<{ category: string; stock: number; avgPrice: number; count: number }>;
}

interface AdminReview {
  id: number;
  productId: number;
  productName: string | null;
  authorName: string;
  rating: number;
  title: string;
  comment: string;
  createdAt: string;
}

export const AdminPage: React.FC = () => {
  const { userProfile, isAdmin, mfaRequired, authLoading, setAuthModalOpen, navigate, showToast } = useStore();
  const [tab, setTab] = useState<AdminTab>('overview');
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [products, setProducts] = useState<ProductDTO[]>([]);
  const [orders, setOrders] = useState<OrderDTO[]>([]);
  const [customers, setCustomers] = useState<Array<{ id: number; email: string; displayName: string; role: string; createdAt: string }>>([]);
  const [subscribers, setSubscribers] = useState<Array<{ id: number; email: string; createdAt: string }>>([]);
  const [coupons, setCoupons] = useState<CouponDTO[]>([]);
  const [reviews, setReviews] = useState<AdminReview[]>([]);
  const [banners, setBanners] = useState<BannerDTO[]>([]);
  const [loading, setLoading] = useState(false);

  // Product modal state
  const [editingProduct, setEditingProduct] = useState<Partial<ProductDTO> | null>(null);
  const [savingProduct, setSavingProduct] = useState(false);

  // New coupon form
  const [newCouponCode, setNewCouponCode] = useState('');
  const [newCouponType, setNewCouponType] = useState<'percent' | 'fixed'>('percent');
  const [newCouponVal, setNewCouponVal] = useState(15);

  // Banner editing state
  const [editingBanner, setEditingBanner] = useState<BannerDTO | null>(null);

  const fetchTab = async (t: AdminTab) => {
    setLoading(true);
    try {
      if (t === 'overview') {
        const res = await authFetch('/api/admin/analytics');
        if (res.ok) setAnalytics(await res.json());
      } else if (t === 'products') {
        const res = await authFetch('/api/admin/products');
        if (res.ok) setProducts((await res.json()).products || []);
      } else if (t === 'orders') {
        const res = await authFetch('/api/admin/orders');
        if (res.ok) setOrders((await res.json()).orders || []);
      } else if (t === 'customers') {
        const res = await authFetch('/api/admin/customers');
        if (res.ok) {
          const d = await res.json();
          setCustomers(d.customers || []);
          setSubscribers(d.subscribers || []);
        }
      } else if (t === 'coupons') {
        const res = await authFetch('/api/admin/coupons');
        if (res.ok) setCoupons((await res.json()).coupons || []);
      } else if (t === 'reviews') {
        const res = await authFetch('/api/admin/reviews');
        if (res.ok) setReviews((await res.json()).reviews || []);
      } else if (t === 'banners') {
        const res = await authFetch('/api/admin/banners');
        if (res.ok) setBanners((await res.json()).banners || []);
      }
    } catch {
      showToast('Failed to load admin data.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAdmin) void fetchTab(tab);
  }, [isAdmin, tab]);

  if (authLoading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center text-sm text-[#593522]">
        Verifying administrator credentials...
      </div>
    );
  }

  if (!userProfile || !isAdmin) {
    return (
      <div className="min-h-[70vh] bg-[#FFFCF8] flex flex-col items-center justify-center px-5 py-20 text-center">
        <Shield className="w-10 h-10 text-[#9A6F40] mb-4" strokeWidth={1.5} />
        <h1 className="font-serif text-3xl text-[#24140F]">
          {mfaRequired ? 'Two-Factor Verification Required' : 'Administrator Access Required'}
        </h1>
        <p className="text-sm text-[#593522] mt-2 max-w-md">
          {mfaRequired
            ? 'Please enter the 6-digit code from Google Authenticator to unlock the store management dashboard.'
            : 'This portal is protected by role-based authentication. Please sign in with the authorized store owner account to manage inventory, orders, coupons, and storefront banners.'}
        </p>
        <div className="mt-6 flex gap-3">
          {(!userProfile || mfaRequired) && (
            <button
              type="button"
              onClick={() => setAuthModalOpen(true)}
              className="px-7 py-3 bg-[#24140F] text-[#FFFCF8] text-xs tracking-[0.14em] uppercase font-medium"
            >
              {mfaRequired ? 'Enter Authenticator Code' : 'Sign In with Google'}
            </button>
          )}
          <button
            type="button"
            onClick={() => navigate('/')}
            className="px-7 py-3 border border-[#E9DFD3] text-[#24140F] text-xs tracking-[0.14em] uppercase font-medium"
          >
            Back to Storefront
          </button>
        </div>
      </div>
    );
  }

  const saveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;
    setSavingProduct(true);
    try {
      const payload = {
        name: editingProduct.name || '',
        subtitle: editingProduct.subtitle || '',
        categorySlug: editingProduct.categorySlug || 'night-bites',
        collection: editingProduct.collection || 'bites',
        chocolateType: editingProduct.chocolateType || 'dark',
        priceCents: Number(editingProduct.priceCents) || 29900,
        compareAtPriceCents: editingProduct.compareAtPriceCents
          ? Number(editingProduct.compareAtPriceCents)
          : null,
        description: editingProduct.description || '',
        ingredients: editingProduct.ingredients || '',
        weight: editingProduct.weight || '200g',
        pieceCount: editingProduct.pieceCount || '16 Pieces',
        imageUrl: editingProduct.imageUrl || PRESET_IMAGES[0],
        stockQuantity: Number(editingProduct.stockQuantity ?? 50),
        isBestSeller: Boolean(editingProduct.isBestSeller),
        isNewArrival: Boolean(editingProduct.isNewArrival),
        isOnSale: Boolean(editingProduct.isOnSale),
        isFeatured: Boolean(editingProduct.isFeatured),
      };
      const isEdit = Boolean(editingProduct.id);
      const res = await authFetch(
        isEdit ? `/api/admin/products/${editingProduct.id}` : '/api/admin/products',
        {
          method: isEdit ? 'PUT' : 'POST',
          body: JSON.stringify(payload),
        },
      );
      if (!res.ok) {
        const d = await res.json();
        showToast(d.error || 'Could not save product.', 'error');
      } else {
        showToast(isEdit ? 'Product updated.' : 'Product added.');
        setEditingProduct(null);
        void fetchTab('products');
      }
    } finally {
      setSavingProduct(false);
    }
  };

  const deleteProduct = async (id: number) => {
    const res = await authFetch(`/api/admin/products/${id}`, { method: 'DELETE' });
    if (res.ok) {
      setProducts((prev) => prev.filter((p) => p.id !== id));
      showToast('Product deleted.', 'info');
    }
  };

  const updateOrderStatus = async (orderId: number, orderStatus: string) => {
    const res = await authFetch(`/api/admin/orders/${orderId}`, {
      method: 'PATCH',
      body: JSON.stringify({ orderStatus }),
    });
    if (res.ok) {
      setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, orderStatus } : o)));
      showToast(`Order marked as ${orderStatus}.`);
    }
  };

  const createCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await authFetch('/api/admin/coupons', {
      method: 'POST',
      body: JSON.stringify({
        code: newCouponCode.trim().toUpperCase(),
        discountType: newCouponType,
        discountValue:
          newCouponType === 'fixed' ? Math.round(Number(newCouponVal) * 100) : Number(newCouponVal),
        minOrderCents: 0,
        active: true,
      }),
    });
    if (res.ok) {
      setNewCouponCode('');
      showToast('Coupon created.');
      void fetchTab('coupons');
    } else {
      showToast('Could not create coupon (code may already exist).', 'error');
    }
  };

  const saveBanner = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingBanner) return;
    const res = await authFetch(`/api/admin/banners/${editingBanner.id}`, {
      method: 'PUT',
      body: JSON.stringify({
        eyebrow: editingBanner.eyebrow,
        headline: editingBanner.headline,
        highlightText: editingBanner.highlightText,
        description: editingBanner.description,
        ctaText: editingBanner.ctaText,
        ctaLink: editingBanner.ctaLink,
        active: editingBanner.active,
      }),
    });
    if (res.ok) {
      showToast('Banner updated.');
      setEditingBanner(null);
      void fetchTab('banners');
    }
  };

  const navItems: Array<{ key: AdminTab; label: string; icon: React.ElementType }> = [
    { key: 'overview', label: 'Overview', icon: LayoutDashboard },
    { key: 'products', label: 'Products', icon: Package },
    { key: 'orders', label: 'Orders', icon: ShoppingBag },
    { key: 'customers', label: 'Customers', icon: Users },
    { key: 'coupons', label: 'Coupons', icon: Tag },
    { key: 'reviews', label: 'Reviews', icon: MessageSquare },
    { key: 'banners', label: 'Banners', icon: ImageIcon },
  ];

  return (
    <div className="bg-[#F8F3EC]/50 min-h-[82vh]">
      <div className="max-w-[1440px] mx-auto px-4 lg:px-10 py-8 flex flex-col lg:flex-row gap-8">
        {/* Sidebar */}
        <aside className="lg:w-60 shrink-0">
          <div className="bg-[#24140F] text-[#FFFCF8] p-5 space-y-1">
            <div className="pb-4 mb-3 border-b border-[#E9DFD3]/15">
              <p className="text-[10px] tracking-[0.2em] uppercase text-[#C69A63]">
                Store Management
              </p>
              <h1 className="font-serif text-xl mt-0.5">Night Candy Admin</h1>
            </div>
            {navItems.map(({ key, label, icon: Icon }) => (
              <button
                key={key}
                type="button"
                onClick={() => setTab(key)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 text-sm transition-colors ${
                  tab === key
                    ? 'bg-[#C69A63] text-[#24140F] font-semibold'
                    : 'text-[#E9DFD3]/85 hover:bg-[#321B14]'
                }`}
              >
                <Icon className="w-4 h-4" />
                {label}
              </button>
            ))}
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 min-w-0 bg-[#FFFCF8] border border-[#E9DFD3] p-6 sm:p-8">
          {loading && (
            <p className="text-xs text-[#9A6F40] uppercase tracking-[0.14em] mb-4">
              Refreshing records...
            </p>
          )}

          {/* OVERVIEW */}
          {tab === 'overview' && analytics && (
            <div className="space-y-8">
              <div>
                <h2 className="font-serif text-3xl text-[#24140F]">Sales Analytics</h2>
                <p className="text-sm text-[#593522] mt-1">
                  Live storefront inventory, revenue, and customer engagement metrics.
                </p>
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { label: 'Total Revenue', val: formatPrice(analytics.totalRevenueCents) },
                  { label: 'Orders', val: analytics.totalOrders.toLocaleString() },
                  { label: 'Products', val: analytics.totalProducts.toLocaleString() },
                  { label: 'Newsletter', val: analytics.newsletterCount.toLocaleString() },
                ].map((kpi) => (
                  <div key={kpi.label} className="bg-[#F8F3EC] border border-[#E9DFD3] p-5">
                    <p className="text-[11px] uppercase tracking-[0.12em] text-[#593522]">
                      {kpi.label}
                    </p>
                    <p className="font-serif text-2xl sm:text-3xl font-medium text-[#24140F] mt-1 tabular-nums">
                      {kpi.val}
                    </p>
                  </div>
                ))}
              </div>

              {/* Inventory by Category Chart */}
              <div className="border border-[#E9DFD3] p-5">
                <h3 className="font-serif text-xl text-[#24140F] mb-4">
                  Inventory Units by Category
                </h3>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={analytics.categoryBreakdown}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E9DFD3" />
                      <XAxis dataKey="category" tick={{ fontSize: 11, fill: '#593522' }} />
                      <YAxis tick={{ fontSize: 11, fill: '#593522' }} />
                      <Tooltip />
                      <Bar dataKey="stock" fill="#C69A63" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Recent Orders */}
              <div>
                <h3 className="font-serif text-xl text-[#24140F] mb-3">Recent Orders</h3>
                <div className="overflow-x-auto border border-[#E9DFD3]">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-[#F8F3EC] text-[11px] uppercase tracking-[0.1em] text-[#593522]">
                      <tr>
                        <th className="px-4 py-3">Order</th>
                        <th className="px-4 py-3">Customer</th>
                        <th className="px-4 py-3">Status</th>
                        <th className="px-4 py-3 text-right">Total</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E9DFD3]">
                      {analytics.recentOrders.map((o) => (
                        <tr key={o.id}>
                          <td className="px-4 py-3 font-medium">#{o.orderNumber}</td>
                          <td className="px-4 py-3 text-[#593522]">{o.customerName}</td>
                          <td className="px-4 py-3 capitalize">{o.orderStatus}</td>
                          <td className="px-4 py-3 text-right tabular-nums font-semibold">
                            {formatPrice(o.totalCents)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* PRODUCTS */}
          {tab === 'products' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <h2 className="font-serif text-3xl text-[#24140F]">Products &amp; Inventory</h2>
                <button
                  type="button"
                  onClick={() =>
                    setEditingProduct({
                      name: '',
                      subtitle: 'Chocolate Bar',
                      categorySlug: 'night-bites',
                      collection: 'bites',
                      chocolateType: 'dark',
                      priceCents: 29900,
                      description: '',
                      ingredients: '',
                      weight: '100g',
                      pieceCount: '1 Unit',
                      imageUrl: PRESET_IMAGES[0],
                      stockQuantity: 50,
                      isBestSeller: false,
                      isNewArrival: true,
                      isOnSale: false,
                      isFeatured: false,
                    })
                  }
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#24140F] text-[#FFFCF8] text-xs tracking-[0.14em] uppercase font-medium"
                >
                  <Plus className="w-4 h-4" /> Add Product
                </button>
              </div>

              <div className="overflow-x-auto border border-[#E9DFD3]">
                <table className="w-full text-sm text-left">
                  <thead className="bg-[#F8F3EC] text-[11px] uppercase tracking-[0.1em] text-[#593522]">
                    <tr>
                      <th className="px-4 py-3">Product</th>
                      <th className="px-4 py-3">Category</th>
                      <th className="px-4 py-3 text-right">Price</th>
                      <th className="px-4 py-3 text-right">Stock</th>
                      <th className="px-4 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E9DFD3]">
                    {products.map((p) => (
                      <tr key={p.id}>
                        <td className="px-4 py-3 flex items-center gap-3">
                          <SafeImage src={p.imageUrl} alt={p.name} className="w-10 h-10 object-cover" />
                          <div>
                            <div className="font-medium text-[#24140F]">{p.name}</div>
                            <div className="text-xs text-[#593522]/75">{p.subtitle}</div>
                          </div>
                        </td>
                        <td className="px-4 py-3 capitalize text-[#593522]">
                          {p.categorySlug.replace(/-/g, ' ')}
                        </td>
                        <td className="px-4 py-3 text-right tabular-nums font-medium">
                          {formatPrice(p.priceCents)}
                        </td>
                        <td className="px-4 py-3 text-right tabular-nums">{p.stockQuantity}</td>
                        <td className="px-4 py-3 text-right space-x-2">
                          <button
                            type="button"
                            onClick={() => setEditingProduct(p)}
                            className="p-1.5 text-[#593522] hover:text-[#24140F]"
                            aria-label={`Edit ${p.name}`}
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteProduct(p.id)}
                            className="p-1.5 text-[#9E3E30] hover:opacity-75"
                            aria-label={`Delete ${p.name}`}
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

          {/* ORDERS */}
          {tab === 'orders' && (
            <div className="space-y-5">
              <h2 className="font-serif text-3xl text-[#24140F]">Customer Orders</h2>
              <div className="overflow-x-auto border border-[#E9DFD3]">
                <table className="w-full text-sm text-left">
                  <thead className="bg-[#F8F3EC] text-[11px] uppercase tracking-[0.1em] text-[#593522]">
                    <tr>
                      <th className="px-4 py-3">Order #</th>
                      <th className="px-4 py-3">Customer</th>
                      <th className="px-4 py-3">Payment</th>
                      <th className="px-4 py-3 text-right">Total</th>
                      <th className="px-4 py-3">Fulfillment</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E9DFD3]">
                    {orders.map((o) => (
                      <tr key={o.id}>
                        <td className="px-4 py-3 font-medium">#{o.orderNumber}</td>
                        <td className="px-4 py-3">
                          <div>{o.customerName}</div>
                          <div className="text-xs text-[#593522]/75">{o.customerEmail}</div>
                        </td>
                        <td className="px-4 py-3 text-xs text-[#593522]">
                          {o.paymentStatus.replace(/_/g, ' ')}
                        </td>
                        <td className="px-4 py-3 text-right tabular-nums font-semibold">
                          {formatPrice(o.totalCents)}
                        </td>
                        <td className="px-4 py-3">
                          <select
                            value={o.orderStatus}
                            onChange={(e) => updateOrderStatus(o.id, e.target.value)}
                            className="px-2.5 py-1.5 border border-[#E9DFD3] bg-[#FFFCF8] text-xs"
                          >
                            <option value="pending">Pending</option>
                            <option value="processing">Processing</option>
                            <option value="shipped">Shipped</option>
                            <option value="delivered">Delivered</option>
                            <option value="cancelled">Cancelled</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* CUSTOMERS */}
          {tab === 'customers' && (
            <div className="space-y-8">
              <div>
                <h2 className="font-serif text-3xl text-[#24140F] mb-3">Registered Customers</h2>
                <div className="border border-[#E9DFD3] overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-[#F8F3EC] text-[11px] uppercase tracking-[0.1em] text-[#593522]">
                      <tr>
                        <th className="px-4 py-3">Name</th>
                        <th className="px-4 py-3">Email</th>
                        <th className="px-4 py-3">Role</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E9DFD3]">
                      {customers.map((c) => (
                        <tr key={c.id}>
                          <td className="px-4 py-3 font-medium">{c.displayName}</td>
                          <td className="px-4 py-3 text-[#593522]">{c.email}</td>
                          <td className="px-4 py-3 capitalize">{c.role}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
              <div>
                <h3 className="font-serif text-2xl text-[#24140F] mb-3">
                  Newsletter Subscribers ({subscribers.length})
                </h3>
                <div className="border border-[#E9DFD3] divide-y divide-[#E9DFD3]">
                  {subscribers.map((s) => (
                    <div key={s.id} className="px-4 py-2.5 flex justify-between text-sm">
                      <span>{s.email}</span>
                      <span className="text-xs text-[#593522]/70">
                        {new Date(s.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  ))}
                  {subscribers.length === 0 && (
                    <p className="p-4 text-sm text-[#593522]/70">No subscribers yet.</p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* COUPONS */}
          {tab === 'coupons' && (
            <div className="space-y-6">
              <h2 className="font-serif text-3xl text-[#24140F]">Discount Coupons</h2>
              <form
                onSubmit={createCoupon}
                className="flex flex-wrap gap-3 p-4 bg-[#F8F3EC] border border-[#E9DFD3]"
              >
                <input
                  required
                  value={newCouponCode}
                  onChange={(e) => setNewCouponCode(e.target.value)}
                  placeholder="Code (e.g. HOLIDAY15)"
                  className="px-3 py-2 border border-[#E9DFD3] bg-[#FFFCF8] text-sm uppercase"
                />
                <select
                  value={newCouponType}
                  onChange={(e) => setNewCouponType(e.target.value as 'percent' | 'fixed')}
                  className="px-3 py-2 border border-[#E9DFD3] bg-[#FFFCF8] text-sm"
                >
                  <option value="percent">Percentage (%)</option>
                  <option value="fixed">Fixed (₹)</option>
                </select>
                <input
                  type="number"
                  min={1}
                  required
                  value={newCouponVal}
                  onChange={(e) => setNewCouponVal(Number(e.target.value))}
                  className="w-24 px-3 py-2 border border-[#E9DFD3] bg-[#FFFCF8] text-sm"
                />
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#24140F] text-[#FFFCF8] text-xs uppercase tracking-[0.12em]"
                >
                  Create Coupon
                </button>
              </form>

              <div className="border border-[#E9DFD3] overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-[#F8F3EC] text-[11px] uppercase tracking-[0.1em] text-[#593522]">
                    <tr>
                      <th className="px-4 py-3">Code</th>
                      <th className="px-4 py-3">Discount</th>
                      <th className="px-4 py-3">Used</th>
                      <th className="px-4 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E9DFD3]">
                    {coupons.map((c) => (
                      <tr key={c.id}>
                        <td className="px-4 py-3 font-semibold">{c.code}</td>
                        <td className="px-4 py-3">
                          {c.discountType === 'percent'
                            ? `${c.discountValue}% off`
                            : `${formatPrice(c.discountValue)} off`}
                        </td>
                        <td className="px-4 py-3 tabular-nums">{c.usageCount}</td>
                        <td className="px-4 py-3 text-right space-x-3">
                          <button
                            type="button"
                            onClick={async () => {
                              await authFetch(`/api/admin/coupons/${c.id}`, {
                                method: 'PATCH',
                                body: JSON.stringify({ active: !c.active }),
                              });
                              void fetchTab('coupons');
                            }}
                            className="text-xs underline text-[#9A6F40]"
                          >
                            {c.active ? 'Disable' : 'Enable'}
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              await authFetch(`/api/admin/coupons/${c.id}`, { method: 'DELETE' });
                              void fetchTab('coupons');
                            }}
                            className="text-xs text-[#9E3E30]"
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* REVIEWS */}
          {tab === 'reviews' && (
            <div className="space-y-5">
              <h2 className="font-serif text-3xl text-[#24140F]">Customer Reviews</h2>
              <div className="divide-y divide-[#E9DFD3] border border-[#E9DFD3]">
                {reviews.map((r) => (
                  <div key={r.id} className="p-4 flex items-start justify-between gap-4">
                    <div>
                      <div className="text-sm font-semibold text-[#24140F]">
                        {r.authorName} · {r.rating}/5 ·{' '}
                        <span className="text-[#9A6F40]">{r.productName || 'Product'}</span>
                      </div>
                      <p className="text-sm text-[#593522] mt-1">{r.comment}</p>
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        await authFetch(`/api/admin/reviews/${r.id}`, { method: 'DELETE' });
                        setReviews((prev) => prev.filter((item) => item.id !== r.id));
                        showToast('Review removed.', 'info');
                      }}
                      className="text-xs text-[#9E3E30] shrink-0"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* BANNERS */}
          {tab === 'banners' && (
            <div className="space-y-5">
              <h2 className="font-serif text-3xl text-[#24140F]">Homepage Promotional Banners</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {banners.map((b) => (
                  <div key={b.id} className="border border-[#E9DFD3] p-4 flex flex-col justify-between gap-3">
                    <div>
                      <SafeImage src={b.imageUrl} alt={b.headline} className="w-full h-32 object-cover mb-3" />
                      <p className="text-[11px] uppercase tracking-[0.14em] text-[#9A6F40]">{b.slot}</p>
                      <h3 className="font-serif text-lg text-[#24140F] whitespace-pre-line">{b.headline}</h3>
                      <p className="text-xs text-[#593522] mt-1 line-clamp-2">{b.description}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setEditingBanner(b)}
                      className="px-4 py-2 border border-[#24140F] text-xs uppercase tracking-[0.12em] hover:bg-[#24140F] hover:text-[#FFFCF8] transition-colors"
                    >
                      Edit Banner
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Product Editor Modal */}
      {editingProduct && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#24140F]/65 p-4 overflow-y-auto">
          <form
            onSubmit={saveProduct}
            className="bg-[#FFFCF8] border border-[#E9DFD3] max-w-2xl w-full p-6 sm:p-8 space-y-4 my-8"
          >
            <div className="flex justify-between items-center border-b border-[#E9DFD3] pb-3">
              <h3 className="font-serif text-2xl text-[#24140F]">
                {editingProduct.id ? 'Edit Product' : 'Add New Product'}
              </h3>
              <button type="button" onClick={() => setEditingProduct(null)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <input
                required
                placeholder="Product Name"
                value={editingProduct.name || ''}
                onChange={(e) => setEditingProduct({ ...editingProduct, name: e.target.value })}
                className="px-3 py-2 border border-[#E9DFD3]"
              />
              <input
                placeholder="Subtitle (e.g. 16 Pieces)"
                value={editingProduct.subtitle || ''}
                onChange={(e) => setEditingProduct({ ...editingProduct, subtitle: e.target.value })}
                className="px-3 py-2 border border-[#E9DFD3]"
              />
              <select
                value={editingProduct.categorySlug || 'night-bites'}
                onChange={(e) => setEditingProduct({ ...editingProduct, categorySlug: e.target.value })}
                className="px-3 py-2 border border-[#E9DFD3]"
              >
                <option value="night-bites">Night Bites – Intimacy Chocolates</option>
                <option value="night-care">Night Care – Intimate Wellness</option>
                <option value="night-play">Night Play – Couple Games</option>
                <option value="night-desire">Night Desire – Pleasure Products</option>
                <option value="night-boxes">Night Boxes – Curated Gift Kits</option>
              </select>
              <input
                type="number"
                required
                placeholder="Price in paise (e.g. 29900 = ₹299)"
                value={editingProduct.priceCents ?? 29900}
                onChange={(e) => setEditingProduct({ ...editingProduct, priceCents: Number(e.target.value) })}
                className="px-3 py-2 border border-[#E9DFD3]"
              />
              <input
                type="number"
                required
                placeholder="Stock Quantity"
                value={editingProduct.stockQuantity ?? 50}
                onChange={(e) => setEditingProduct({ ...editingProduct, stockQuantity: Number(e.target.value) })}
                className="px-3 py-2 border border-[#E9DFD3]"
              />
              <select
                value={editingProduct.chocolateType || 'dark'}
                onChange={(e) => setEditingProduct({ ...editingProduct, chocolateType: e.target.value })}
                className="px-3 py-2 border border-[#E9DFD3]"
              >
                <option value="dark">Chocolate (Dark)</option>
                <option value="milk">Chocolate (Milk)</option>
                <option value="white">Chocolate (White)</option>
                <option value="assorted">Assorted</option>
                <option value="wellness">Intimate Wellness</option>
                <option value="games">Couple Games</option>
                <option value="pleasure">Pleasure Products</option>
                <option value="kit">Curated Gift Kit</option>
              </select>
            </div>
            <input
              required
              placeholder="Image URL"
              value={editingProduct.imageUrl || ''}
              onChange={(e) => setEditingProduct({ ...editingProduct, imageUrl: e.target.value })}
              className="w-full px-3 py-2 border border-[#E9DFD3] text-sm"
            />
            <div className="flex gap-2 overflow-x-auto pb-1">
              {PRESET_IMAGES.map((img) => (
                <button
                  key={img}
                  type="button"
                  onClick={() => setEditingProduct({ ...editingProduct, imageUrl: img })}
                  className={`w-12 h-12 shrink-0 border-2 ${
                    editingProduct.imageUrl === img ? 'border-[#C69A63]' : 'border-transparent'
                  }`}
                >
                  <SafeImage src={img} alt="Preset thumbnail" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
            <textarea
              required
              rows={3}
              placeholder="Product Description"
              value={editingProduct.description || ''}
              onChange={(e) => setEditingProduct({ ...editingProduct, description: e.target.value })}
              className="w-full px-3 py-2 border border-[#E9DFD3] text-sm"
            />
            <div className="flex flex-wrap gap-4 text-xs">
              <label className="flex items-center gap-1.5">
                <input
                  type="checkbox"
                  checked={Boolean(editingProduct.isBestSeller)}
                  onChange={(e) => setEditingProduct({ ...editingProduct, isBestSeller: e.target.checked })}
                />
                Best Seller
              </label>
              <label className="flex items-center gap-1.5">
                <input
                  type="checkbox"
                  checked={Boolean(editingProduct.isOnSale)}
                  onChange={(e) => setEditingProduct({ ...editingProduct, isOnSale: e.target.checked })}
                />
                On Sale
              </label>
              <label className="flex items-center gap-1.5">
                <input
                  type="checkbox"
                  checked={Boolean(editingProduct.isFeatured)}
                  onChange={(e) => setEditingProduct({ ...editingProduct, isFeatured: e.target.checked })}
                />
                Featured
              </label>
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setEditingProduct(null)}
                className="px-5 py-2.5 border border-[#E9DFD3] text-xs uppercase tracking-[0.12em]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={savingProduct}
                className="px-6 py-2.5 bg-[#24140F] text-[#FFFCF8] text-xs uppercase tracking-[0.14em]"
              >
                {savingProduct ? 'Saving...' : 'Save Product'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Banner Editor Modal */}
      {editingBanner && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#24140F]/65 p-4">
          <form
            onSubmit={saveBanner}
            className="bg-[#FFFCF8] border border-[#E9DFD3] max-w-lg w-full p-6 space-y-4"
          >
            <h3 className="font-serif text-2xl text-[#24140F]">Edit Banner ({editingBanner.slot})</h3>
            <input
              placeholder="Eyebrow"
              value={editingBanner.eyebrow}
              onChange={(e) => setEditingBanner({ ...editingBanner, eyebrow: e.target.value })}
              className="w-full px-3 py-2 border border-[#E9DFD3] text-sm"
            />
            <textarea
              rows={2}
              placeholder="Headline"
              value={editingBanner.headline}
              onChange={(e) => setEditingBanner({ ...editingBanner, headline: e.target.value })}
              className="w-full px-3 py-2 border border-[#E9DFD3] text-sm"
            />
            <input
              placeholder="Highlight Text (gold accent)"
              value={editingBanner.highlightText}
              onChange={(e) => setEditingBanner({ ...editingBanner, highlightText: e.target.value })}
              className="w-full px-3 py-2 border border-[#E9DFD3] text-sm"
            />
            <textarea
              rows={2}
              placeholder="Description"
              value={editingBanner.description}
              onChange={(e) => setEditingBanner({ ...editingBanner, description: e.target.value })}
              className="w-full px-3 py-2 border border-[#E9DFD3] text-sm"
            />
            <div className="grid grid-cols-2 gap-3">
              <input
                placeholder="CTA Text"
                value={editingBanner.ctaText}
                onChange={(e) => setEditingBanner({ ...editingBanner, ctaText: e.target.value })}
                className="px-3 py-2 border border-[#E9DFD3] text-sm"
              />
              <input
                placeholder="CTA Link"
                value={editingBanner.ctaLink}
                onChange={(e) => setEditingBanner({ ...editingBanner, ctaLink: e.target.value })}
                className="px-3 py-2 border border-[#E9DFD3] text-sm"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingBanner(null)}
                className="px-4 py-2 border border-[#E9DFD3] text-xs uppercase"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-[#24140F] text-[#FFFCF8] text-xs uppercase"
              >
                Save Banner
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
