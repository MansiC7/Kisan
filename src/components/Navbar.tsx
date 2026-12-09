import React, { useState } from 'react';
import { Search, User, Heart, ShoppingBag, Menu, X } from 'lucide-react';
import { MainCategorySlug } from '../data/catalog';

export type ActivePage =
  | { view: 'home' }
  | { view: 'category'; slug: MainCategorySlug; sub?: string }
  | { view: 'product'; productId: string }
  | { view: 'about' }
  | { view: 'contact' }
  | { view: 'farmers-corner' }
  | { view: 'account' }
  | { view: 'wishlist' }
  | { view: 'checkout' }
  | { view: 'admin' };

interface NavbarProps {
  activePage: ActivePage;
  onNavigate: (page: ActivePage) => void;
  cartCount: number;
  wishlistCount: number;
  onOpenCart: () => void;
  searchQuery: string;
  onSearchSubmit: (q: string) => void;
  userName?: string | null;
}

const NAV_LINKS: { label: string; page: ActivePage; key: string }[] = [
  { label: 'Home', page: { view: 'home' }, key: 'home' },
  { label: 'Plants', page: { view: 'category', slug: 'plants' }, key: 'plants' },
  { label: 'Seeds', page: { view: 'category', slug: 'seeds' }, key: 'seeds' },
  { label: 'Fertilizers', page: { view: 'category', slug: 'fertilizers' }, key: 'fertilizers' },
  { label: 'Vegetables', page: { view: 'category', slug: 'vegetables' }, key: 'vegetables' },
  { label: 'Fruits', page: { view: 'category', slug: 'fruits' }, key: 'fruits' },
  { label: 'Crops', page: { view: 'category', slug: 'crops' }, key: 'crops' },
  { label: 'Flowers', page: { view: 'category', slug: 'flowers' }, key: 'flowers' },
  { label: 'About Us', page: { view: 'about' }, key: 'about' },
  { label: 'Contact', page: { view: 'contact' }, key: 'contact' },
];

export const Navbar: React.FC<NavbarProps> = ({
  activePage,
  onNavigate,
  cartCount,
  wishlistCount,
  onOpenCart,
  searchQuery,
  onSearchSubmit,
  userName,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [localSearch, setLocalSearch] = useState(searchQuery);

  const isLinkActive = (item: (typeof NAV_LINKS)[number]) => {
    if (item.page.view === 'home' && activePage.view === 'home') return true;
    if (item.page.view === 'about' && activePage.view === 'about') return true;
    if (item.page.view === 'contact' && activePage.view === 'contact') return true;
    if (item.page.view === 'category' && activePage.view === 'category') {
      return item.page.slug === activePage.slug;
    }
    return false;
  };

  const handleSearchForm = (e: React.FormEvent) => {
    e.preventDefault();
    onSearchSubmit(localSearch);
    setSearchOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#0B271B]/72 backdrop-blur-lg border-b border-[#9FD1A6]/18">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4 lg:gap-6">
        {/* Zone 1: Single-element Brand Wordmark */}
        <button
          type="button"
          onClick={() => onNavigate({ view: 'home' })}
          className="font-display text-2xl sm:text-[28px] font-bold tracking-[0.08em] text-[#EFF7F0] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D7A84B]"
        >
          KISAN
        </button>

        {/* Zone 2: Clean Single-Line Floating Navigation */}
        <nav
          aria-label="Primary Navigation"
          className="hidden xl:flex items-center gap-5 text-[13px] font-medium text-[#CBE5CE]/85"
        >
          {NAV_LINKS.map((item) => {
            const active = isLinkActive(item);
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => onNavigate(item.page)}
                className={`relative py-1 whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer hover:text-[#EFF7F0] ${
                  active ? 'text-[#D7A84B] font-semibold' : ''
                }`}
              >
                {item.label}
                <span
                  className={`absolute left-0 right-0 -bottom-0.5 h-[1.5px] bg-[#D7A84B] transition-transform duration-200 origin-left ${
                    active ? 'scale-x-100' : 'scale-x-0'
                  }`}
                />
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Right-side Functional Actions */}
        <div className="flex items-center gap-1 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setSearchOpen((v) => !v)}
            aria-label="Search marketplace"
            className="min-h-[40px] min-w-[40px] px-2.5 flex items-center gap-1.5 text-xs font-medium text-[#EFF7F0] hover:bg-[#4F8A45]/25 rounded-md transition-colors cursor-pointer whitespace-nowrap"
          >
            <Search className="w-4 h-4 text-[#B8DAB9]" />
            <span className="hidden sm:inline">Search</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate({ view: 'account' })}
            aria-label="Account and Orders"
            className="min-h-[40px] min-w-[40px] px-2.5 flex items-center gap-1.5 text-xs font-medium text-[#EFF7F0] hover:bg-[#4F8A45]/25 rounded-md transition-colors cursor-pointer whitespace-nowrap"
          >
            <User className="w-4 h-4 text-[#B8DAB9]" />
            <span className="hidden md:inline truncate max-w-[90px]">
              {userName ? userName.split(' ')[0] : 'Account'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate({ view: 'wishlist' })}
            aria-label={`Wishlist (${wishlistCount} items)`}
            className="min-h-[40px] min-w-[40px] px-2.5 flex items-center gap-1.5 text-xs font-medium text-[#EFF7F0] hover:bg-[#4F8A45]/25 rounded-md transition-colors cursor-pointer whitespace-nowrap"
          >
            <Heart className="w-4 h-4 text-[#B8DAB9]" />
            <span className="hidden sm:inline tabular-nums">
              Wishlist{wishlistCount > 0 ? ` (${wishlistCount})` : ''}
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenCart}
            aria-label={`Shopping Cart (${cartCount} items)`}
            className="min-h-[40px] px-3.5 py-2 flex items-center gap-2 text-xs font-semibold bg-[#4F8A45]/85 text-[#EFF7F0] hover:bg-[#5E9F53] border border-[#9FD1A6]/30 rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 tabular-nums"
          >
            <ShoppingBag className="w-4 h-4" />
            <span>Cart ({cartCount})</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle navigation menu"
            className="xl:hidden min-h-[40px] min-w-[40px] flex items-center justify-center text-[#EFF7F0] hover:bg-[#4F8A45]/25 rounded-md cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Inline Expandable Search Bar */}
      {searchOpen && (
        <div className="border-t border-[#9FD1A6]/15 bg-[#0D2D20]/85 backdrop-blur-md px-4 sm:px-6 lg:px-8 py-3">
          <form onSubmit={handleSearchForm} className="max-w-2xl mx-auto flex items-center gap-2">
            <input
              type="search"
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
              placeholder="Search seeds, Alphonso saplings, vermicompost, grapes, turmeric..."
              className="flex-1 min-h-[42px] px-4 text-sm bg-[#123D2A]/75 border border-[#9FD1A6]/30 rounded-md text-[#EFF7F0] placeholder:text-[#B8DAB9]/60 focus:outline-none focus:border-[#D7A84B]"
              autoFocus
            />
            <button
              type="submit"
              className="min-h-[42px] px-5 bg-[#4F8A45] text-[#EFF7F0] text-xs font-semibold tracking-wider uppercase rounded-md hover:bg-[#5DA351] transition-colors cursor-pointer whitespace-nowrap"
            >
              Search
            </button>
          </form>
        </div>
      )}

      {/* Mobile & Tablet Navigation Drawer */}
      {mobileOpen && (
        <nav
          aria-label="Mobile Navigation"
          className="xl:hidden border-t border-[#9FD1A6]/15 bg-[#0D2D20]/92 backdrop-blur-lg px-4 py-4 grid grid-cols-2 sm:grid-cols-3 gap-2"
        >
          {NAV_LINKS.map((item) => {
            const active = isLinkActive(item);
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => {
                  onNavigate(item.page);
                  setMobileOpen(false);
                }}
                className={`min-h-[44px] px-3 text-left text-sm rounded-md transition-colors cursor-pointer whitespace-nowrap truncate ${
                  active
                    ? 'bg-[#4F8A45]/85 text-[#EFF7F0] font-semibold'
                    : 'text-[#EFF7F0]/90 hover:bg-[#195138]/70'
                }`}
              >
                {item.label}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => {
              onNavigate({ view: 'farmers-corner' });
              setMobileOpen(false);
            }}
            className="min-h-[44px] px-3 text-left text-sm text-[#EFF7F0]/90 hover:bg-[#195138]/70 rounded-md cursor-pointer whitespace-nowrap"
          >
            Farmer's Corner
          </button>
          <button
            type="button"
            onClick={() => {
              onNavigate({ view: 'admin' });
              setMobileOpen(false);
            }}
            className="min-h-[44px] px-3 text-left text-sm text-[#D7A84B] hover:bg-[#195138]/70 rounded-md cursor-pointer whitespace-nowrap"
          >
            Admin Studio
          </button>
        </nav>
      )}
    </header>
  );
};
