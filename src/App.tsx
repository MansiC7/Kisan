import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Sprout } from 'lucide-react';
import {
  INITIAL_PRODUCTS,
  CATEGORIES,
  GENERATED_IMAGES,
  ProductItem,
} from './data/catalog';
import { CinematicIntro } from './components/CinematicIntro';
import { Navbar, ActivePage } from './components/Navbar';
import { CategoryShowcase, ProductCatalogExplorer } from './components/MarketplaceCatalog';
import { MaharashtraSection } from './components/MaharashtraSection';
import { FarmersCorner } from './components/FarmersCorner';
import { ProductDetailView } from './components/ProductDetailView';
import { AboutPage, ContactPage } from './components/AboutAndContact';
import { CartDrawer, CartEntry } from './components/CartDrawer';
import {
  WishlistView,
  AccountView,
  CheckoutView,
  AuthUser,
} from './components/AccountCheckoutWishlist';
import { AdminDashboard } from './components/AdminDashboard';
import { ResilientMedia } from './components/BotanicalVisuals';

const CART_STORAGE_KEY = 'kisan_cart_v1';
const WISHLIST_STORAGE_KEY = 'kisan_wishlist_v1';

export default function App() {
  const [showIntro, setShowIntro] = useState<boolean>(true);
  const [activePage, setActivePage] = useState<ActivePage>({ view: 'home' });
  const [products, setProducts] = useState<ProductItem[]>(INITIAL_PRODUCTS);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [cartOpen, setCartOpen] = useState<boolean>(false);

  const [cart, setCart] = useState<CartEntry[]>(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as CartEntry[]) : [];
    } catch {
      return [];
    }
  });

  const [wishlistIds, setWishlistIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(WISHLIST_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as string[]) : [];
    } catch {
      return [];
    }
  });

  const [authToken, setAuthToken] = useState<string | null>(null);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [adminToken, setAdminToken] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // ignore storage errors
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlistIds));
    } catch {
      // ignore storage errors
    }
  }, [wishlistIds]);

  const loadProducts = useCallback(async () => {
    try {
      const res = await fetch('/api/products');
      if (res.ok) {
        const data = (await res.json()) as ProductItem[];
        if (Array.isArray(data) && data.length > 0) {
          setProducts(data);
        }
      }
    } catch {
      // keep initial catalog fallback
    }
  }, []);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const navigate = (page: ActivePage) => {
    setActivePage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSearchSubmit = (q: string) => {
    setSearchQuery(q);
    if (activePage.view !== 'home' && activePage.view !== 'category') {
      setActivePage({ view: 'home' });
    }
    setTimeout(() => {
      document.getElementById('featured-products')?.scrollIntoView({ behavior: 'smooth' });
    }, 80);
  };

  const handleToggleWishlist = (productId: string) => {
    setWishlistIds((prev) =>
      prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId]
    );
  };

  const handleAddToCart = (product: ProductItem, variant: string, qty = 1) => {
    setCart((prev) => {
      const idx = prev.findIndex((i) => i.productId === product.id && i.variant === variant);
      if (idx >= 0) {
        const updated = [...prev];
        updated[idx] = {
          ...updated[idx],
          quantity: Math.min(product.stock, updated[idx].quantity + qty),
        };
        return updated;
      }
      return [...prev, { productId: product.id, variant, quantity: Math.min(product.stock, qty) }];
    });
  };

  const handleBuyNow = (product: ProductItem, variant: string, qty = 1) => {
    handleAddToCart(product, variant, qty);
    navigate({ view: 'checkout' });
  };

  const handleUpdateCartQty = (productId: string, variant: string, delta: number) => {
    const product = products.find((p) => p.id === productId);
    const maxStock = product ? product.stock : 99;
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.productId === productId && item.variant === variant) {
            const nextQty = Math.min(maxStock, item.quantity + delta);
            return nextQty <= 0 ? null : { ...item, quantity: nextQty };
          }
          return item;
        })
        .filter((x): x is CartEntry => x !== null)
    );
  };

  const handleRemoveCartItem = (productId: string, variant: string) => {
    setCart((prev) => prev.filter((i) => !(i.productId === productId && i.variant === variant)));
  };

  const handleOrderSuccess = () => {
    setCart([]);
    loadProducts();
  };

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const selectedProduct =
    activePage.view === 'product' ? products.find((p) => p.id === activePage.productId) : null;

  return (
    <div className="relative min-h-screen flex flex-col text-[#EFF7F0]">
      {/* Fixed Living Ambient Green Farmland Canvas so translucent green cards & shopping lists float visibly */}
      <div className="fixed inset-0 -z-10 overflow-hidden bg-[#0B271B]" aria-hidden="true">
        <img
          src={GENERATED_IMAGES.introFarm}
          alt=""
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover opacity-28 scale-105"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(11, 39, 27, 0.82) 0%, rgba(18, 61, 42, 0.74) 45%, rgba(11, 39, 27, 0.88) 100%)',
          }}
        />
      </div>

      {showIntro && <CinematicIntro onEnter={() => setShowIntro(false)} />}

      <Navbar
        activePage={activePage}
        onNavigate={navigate}
        cartCount={cartCount}
        wishlistCount={wishlistIds.length}
        onOpenCart={() => setCartOpen(true)}
        searchQuery={searchQuery}
        onSearchSubmit={handleSearchSubmit}
        userName={user?.name}
      />

      <main className="flex-1">
        {activePage.view === 'home' && (
          <>
            {/* MAIN HERO SECTION */}
            <section className="relative overflow-hidden bg-[#0D2D20]/62 backdrop-blur-sm border-b border-[#9FD1A6]/18 text-[#EFF7F0]">
              <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 lg:py-28">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
                  <motion.div
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
                    className="lg:col-span-6 relative z-10"
                  >
                    <p className="text-xs font-semibold tracking-[0.24em] uppercase text-[#D7A84B]">
                      Maharashtra Living Agriculture Marketplace
                    </p>

                    <h1
                      className="mt-4 font-display font-semibold text-[#EFF7F0] leading-[0.98] tracking-tight text-balance"
                      style={{ fontSize: 'clamp(2.75rem, 5.2vw, 4.75rem)' }}
                    >
                      FROM THE SOIL TO YOUR SOUL.
                    </h1>

                    <p className="mt-5 text-base sm:text-lg text-[#CBE5CE]/90 leading-relaxed max-w-xl">
                      Everything your farm needs. From premium seeds and fertilizers to plants, fruits, vegetables, and sustainable farming essentials.
                    </p>

                    <div className="mt-8 flex flex-wrap items-center gap-4">
                      <button
                        type="button"
                        onClick={() =>
                          document.getElementById('featured-products')?.scrollIntoView({ behavior: 'smooth' })
                        }
                        className="min-h-[46px] px-7 py-3 inline-flex items-center gap-2.5 bg-[#4F8A45] text-[#EFF7F0] hover:bg-[#5EA152] text-xs font-semibold uppercase tracking-[0.14em] rounded-md transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <span>EXPLORE PRODUCTS</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>

                      <button
                        type="button"
                        onClick={() => navigate({ view: 'about' })}
                        className="min-h-[46px] px-7 py-3 inline-flex items-center gap-2 bg-[#123D2A]/55 backdrop-blur-md border border-[#9FD1A6]/38 text-[#EFF7F0] hover:border-[#D7A84B] hover:text-[#D7A84B] text-xs font-semibold uppercase tracking-[0.14em] rounded-md transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <span>DISCOVER KISAN</span>
                      </button>
                    </div>

                    <div className="mt-10 pt-6 border-t border-[#9FD1A6]/18 flex flex-wrap items-center gap-6 text-xs text-[#A7D3AD]">
                      <span>88%+ Seed Germination Tested</span>
                      <span aria-hidden="true">·</span>
                      <span>7 Maharashtra Farm Belts</span>
                      <span aria-hidden="true">·</span>
                      <span>100% Organic Nutrition Options</span>
                    </div>
                  </motion.div>

                  <motion.div
                    initial={{ opacity: 0, scale: 0.97 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
                    className="lg:col-span-6 relative"
                  >
                    <div className="aspect-[16/11] rounded-2xl overflow-hidden border border-[#9FD1A6]/24 shadow-2xl">
                      <ResilientMedia
                        src={GENERATED_IMAGES.heroSoil}
                        alt="Farmer's hands cradling fertile dark soil and fresh green seedlings in golden sunlight"
                        motif="sapling"
                        className="w-full h-full"
                      />
                    </div>

                    <svg
                      viewBox="0 0 100 100"
                      className="hidden sm:block absolute -bottom-6 -left-6 w-20 h-20 text-[#D7A84B]/80 animate-sway pointer-events-none"
                      fill="none"
                      aria-hidden="true"
                    >
                      <path
                        d="M16 84 C32 52 54 30 86 14 C72 48 52 72 16 84 Z"
                        fill="#123D2A"
                        fillOpacity="0.88"
                        stroke="currentColor"
                        strokeWidth="1.5"
                      />
                      <path d="M16 84 C44 58 64 38 86 14" stroke="currentColor" strokeWidth="1.2" />
                    </svg>
                  </motion.div>
                </div>
              </div>
            </section>

            {/* SHOP BY CATEGORY */}
            <CategoryShowcase
              products={products}
              onSelectCategory={(slug, sub) => navigate({ view: 'category', slug, sub })}
            />

            {/* FEATURED PRODUCTS & FILTERABLE MARKETPLACE */}
            <div className="border-t border-[#9FD1A6]/15">
              <ProductCatalogExplorer
                products={products}
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                wishlistIds={wishlistIds}
                onToggleWishlist={handleToggleWishlist}
                onAddToCart={(p, v) => handleAddToCart(p, v, 1)}
                onViewDetails={(id) => navigate({ view: 'product', productId: id })}
              />
            </div>

            {/* MAHARASHTRA FARMING SECTION */}
            <MaharashtraSection
              onExploreRegionCategory={(cat, districtKeyword) => {
                setSearchQuery('');
                navigate({ view: 'category', slug: cat });
                void districtKeyword;
              }}
            />

            {/* FARMER'S CORNER */}
            <FarmersCorner />
          </>
        )}

        {activePage.view === 'category' && (
          <ProductCatalogExplorer
            products={products}
            initialCategory={activePage.slug}
            initialSubcategory={activePage.sub || 'all'}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            wishlistIds={wishlistIds}
            onToggleWishlist={handleToggleWishlist}
            onAddToCart={(p, v) => handleAddToCart(p, v, 1)}
            onViewDetails={(id) => navigate({ view: 'product', productId: id })}
            showCategoryHeader={true}
          />
        )}

        {activePage.view === 'product' && selectedProduct && (
          <ProductDetailView
            product={selectedProduct}
            allProducts={products}
            isWishlisted={wishlistIds.includes(selectedProduct.id)}
            onToggleWishlist={handleToggleWishlist}
            onAddToCart={handleAddToCart}
            onBuyNow={handleBuyNow}
            onBack={() => navigate({ view: 'home' })}
            onViewDetails={(id) => navigate({ view: 'product', productId: id })}
          />
        )}

        {activePage.view === 'about' && (
          <AboutPage onExploreShop={() => navigate({ view: 'home' })} />
        )}

        {activePage.view === 'contact' && <ContactPage />}

        {activePage.view === 'farmers-corner' && <FarmersCorner />}

        {activePage.view === 'wishlist' && (
          <WishlistView
            products={products}
            wishlistIds={wishlistIds}
            onToggleWishlist={handleToggleWishlist}
            onAddToCart={(p, v) => handleAddToCart(p, v, 1)}
            onViewDetails={(id) => navigate({ view: 'product', productId: id })}
            onExploreShop={() => navigate({ view: 'home' })}
          />
        )}

        {activePage.view === 'account' && (
          <AccountView
            user={user}
            authToken={authToken}
            onAuthSuccess={(token, u) => {
              setAuthToken(token);
              setUser(u);
            }}
            onLogout={() => {
              setAuthToken(null);
              setUser(null);
            }}
            onOpenAdmin={() => navigate({ view: 'admin' })}
          />
        )}

        {activePage.view === 'checkout' && (
          <CheckoutView
            items={cart}
            products={products}
            user={user}
            authToken={authToken}
            onOrderSuccess={handleOrderSuccess}
            onBackToShop={() => navigate({ view: 'home' })}
          />
        )}

        {activePage.view === 'admin' && (
          <AdminDashboard
            products={products}
            onRefreshProducts={loadProducts}
            adminToken={adminToken}
            onAdminToken={setAdminToken}
          />
        )}
      </main>

      {/* EDITORIAL FOOTER */}
      <footer className="bg-[#081F15]/85 backdrop-blur-md text-[#EFF7F0] border-t border-[#9FD1A6]/15">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
            <div className="md:col-span-4">
              <div className="font-display text-3xl font-bold tracking-[0.1em]">KISAN</div>
              <p className="mt-2 font-display italic text-lg text-[#D7A84B]">
                No Farmer, No Food · Growing Together, Naturally.
              </p>
              <p className="mt-3 text-xs text-[#CBE5CE]/78 leading-relaxed max-w-xs">
                Mondhaa Rd, Dharmabad, Maharashtra 431809, India — connecting growers with heirloom seeds, organic soil nourishment, and seasonal farm produce.
              </p>
            </div>

            <div className="md:col-span-4">
              <div className="text-xs font-semibold uppercase tracking-[0.18em] text-[#D7A84B] mb-3">
                Marketplace Categories
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs text-[#CBE5CE]/85">
                {CATEGORIES.map((c) => (
                  <button
                    key={c.slug}
                    type="button"
                    onClick={() => navigate({ view: 'category', slug: c.slug })}
                    className="text-left hover:text-[#D7A84B] py-1 cursor-pointer"
                  >
                    {c.name}
                  </button>
                ))}
              </div>
            </div>

            <div className="md:col-span-4">
              <div className="text-xs font-semibold uppercase tracking-[0.18em] text-[#D7A84B] mb-3">
                Explore & Operations
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs text-[#CBE5CE]/85">
                <button
                  type="button"
                  onClick={() => navigate({ view: 'farmers-corner' })}
                  className="text-left hover:text-[#D7A84B] py-1 cursor-pointer"
                >
                  Farmer’s Corner
                </button>
                <button
                  type="button"
                  onClick={() => navigate({ view: 'about' })}
                  className="text-left hover:text-[#D7A84B] py-1 cursor-pointer"
                >
                  About Us
                </button>
                <button
                  type="button"
                  onClick={() => navigate({ view: 'contact' })}
                  className="text-left hover:text-[#D7A84B] py-1 cursor-pointer"
                >
                  Contact Support
                </button>
                <button
                  type="button"
                  onClick={() => navigate({ view: 'account' })}
                  className="text-left hover:text-[#D7A84B] py-1 cursor-pointer"
                >
                  Account & Orders
                </button>
                <button
                  type="button"
                  onClick={() => navigate({ view: 'admin' })}
                  className="text-left hover:text-[#D7A84B] py-1 cursor-pointer"
                >
                  Admin Dashboard
                </button>
                <button
                  type="button"
                  onClick={() => setShowIntro(true)}
                  className="text-left hover:text-[#D7A84B] py-1 inline-flex items-center gap-1 cursor-pointer"
                >
                  <Sprout className="w-3 h-3" />
                  <span>Replay Farm Intro</span>
                </button>
              </div>
            </div>
          </div>

          <div className="mt-12 pt-6 border-t border-[#9FD1A6]/15 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#A7D3AD]/80">
            <span>© {new Date().getFullYear()} KISAN · Mondhaa Rd, Dharmabad, Maharashtra 431809, India</span>
            <span>All prices in Indian Rupees (₹ INR)</span>
          </div>
        </div>
      </footer>

      <CartDrawer
        isOpen={cartOpen}
        onClose={() => setCartOpen(false)}
        items={cart}
        products={products}
        onUpdateQty={handleUpdateCartQty}
        onRemoveItem={handleRemoveCartItem}
        onCheckout={() => {
          setCartOpen(false);
          navigate({ view: 'checkout' });
        }}
      />
    </div>
  );
}
