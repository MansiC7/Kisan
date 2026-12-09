import React, { useMemo, useState, useEffect } from 'react';
import { ArrowRight, Search, SlidersHorizontal, X } from 'lucide-react';
import {
  CATEGORIES,
  MainCategorySlug,
  ProductItem,
  ProductTypeTag,
} from '../data/catalog';
import { ProductCard } from './ProductCard';
import { ResilientMedia } from './BotanicalVisuals';

interface CategoryShowcaseProps {
  products: ProductItem[];
  onSelectCategory: (slug: MainCategorySlug, sub?: string) => void;
}

export const CategoryShowcase: React.FC<CategoryShowcaseProps> = ({ products, onSelectCategory }) => {
  return (
    <section id="categories-section" className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10 sm:mb-14">
        <div>
          <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[#D7A84B]">
            Curated Agricultural Collections
          </p>
          <h2 className="mt-2 font-display text-3xl sm:text-5xl font-semibold text-[#EFF7F0] tracking-tight text-balance">
            Shop by Category
          </h2>
        </div>
        <p className="text-sm sm:text-base text-[#CBE5CE]/85 max-w-md leading-relaxed">
          Seven foundational pillars of Indian farming—from Sahyadri saplings and living vermicompost to orchard harvests and field crops.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {CATEGORIES.map((category) => {
          const itemCount = products.filter((p) => p.category === category.slug).length;
          return (
            <div
              key={category.slug}
              onClick={() => onSelectCategory(category.slug)}
              className="group flex flex-col bg-[#123D2A]/52 backdrop-blur-md border border-[#9FD1A6]/20 rounded-xl overflow-hidden cursor-pointer transition-all duration-200 hover:-translate-y-1 hover:bg-[#174C35]/68 hover:border-[#D7A84B]/45 hover:shadow-[0_16px_36px_rgba(6,24,16,0.38)]"
            >
              <div className="aspect-[4/3] w-full overflow-hidden bg-[#0E3122]/70">
                <ResilientMedia
                  src={category.image}
                  alt={`${category.name} collection`}
                  motif={category.botanicalMotif}
                  fallbackLabel={category.marathiLabel}
                  className="w-full h-full group-hover:scale-[1.04] transition-transform duration-500"
                />
              </div>

              <div className="flex-1 flex flex-col p-5">
                <div className="flex items-center justify-between text-[11px] font-medium tracking-wider uppercase text-[#A7D3AD]">
                  <span>{category.marathiLabel}</span>
                  <span className="tabular-nums">{itemCount} items</span>
                </div>

                <h3 className="mt-1.5 font-display text-2xl font-semibold text-[#F2F8F3]">
                  {category.name}
                </h3>

                <p className="mt-1.5 text-xs text-[#CBE5CE]/82 leading-relaxed flex-1">
                  {category.subcategories.slice(0, 5).join(' · ')}
                  {category.subcategories.length > 5 ? ` · +${category.subcategories.length - 5} more` : ''}
                </p>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectCategory(category.slug);
                  }}
                  className="mt-4 inline-flex items-center justify-between w-full min-h-[40px] px-4 py-2 text-xs font-semibold tracking-[0.12em] uppercase text-[#EFF7F0] bg-[#0D2E20]/50 border border-[#9FD1A6]/28 group-hover:bg-[#4F8A45] group-hover:border-[#4F8A45] rounded-md transition-colors cursor-pointer"
                >
                  <span>VIEW COLLECTION</span>
                  <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};

interface ProductCatalogExplorerProps {
  products: ProductItem[];
  initialCategory?: MainCategorySlug | 'all';
  initialSubcategory?: string;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  wishlistIds: string[];
  onToggleWishlist: (id: string) => void;
  onAddToCart: (product: ProductItem, variant: string) => void;
  onViewDetails: (productId: string) => void;
  showCategoryHeader?: boolean;
}

const PRODUCT_TYPES: ('all' | ProductTypeTag)[] = [
  'all',
  'Organic',
  'Hybrid',
  'Heirloom',
  'Nursery Live',
  'Fresh Harvest',
  'Bio-Input',
  'Field Crop',
];

export const ProductCatalogExplorer: React.FC<ProductCatalogExplorerProps> = ({
  products,
  initialCategory = 'all',
  initialSubcategory = 'all',
  searchQuery,
  onSearchChange,
  wishlistIds,
  onToggleWishlist,
  onAddToCart,
  onViewDetails,
  showCategoryHeader = false,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<MainCategorySlug | 'all'>(initialCategory);
  const [selectedSubcategory, setSelectedSubcategory] = useState<string>(initialSubcategory);
  const [selectedType, setSelectedType] = useState<'all' | ProductTypeTag>('all');
  const [maxPrice, setMaxPrice] = useState<number>(2000);
  const [inStockOnly, setInStockOnly] = useState<boolean>(false);
  const [sortBy, setSortBy] = useState<'popular' | 'price-asc' | 'price-desc' | 'rating'>('popular');
  const [filtersExpanded, setFiltersExpanded] = useState<boolean>(false);

  useEffect(() => {
    setSelectedCategory(initialCategory);
    setSelectedSubcategory(initialSubcategory || 'all');
  }, [initialCategory, initialSubcategory]);

  const activeCategoryObj = useMemo(
    () => CATEGORIES.find((c) => c.slug === selectedCategory),
    [selectedCategory]
  );

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = products.filter((p) => {
      if (selectedCategory !== 'all' && p.category !== selectedCategory) return false;
      if (selectedSubcategory !== 'all' && p.subcategory.toLowerCase() !== selectedSubcategory.toLowerCase()) {
        return false;
      }
      if (selectedType !== 'all' && p.productType !== selectedType) return false;
      if (p.price > maxPrice) return false;
      if (inStockOnly && p.stock <= 0) return false;
      if (q) {
        const hay = `${p.name} ${p.category} ${p.subcategory} ${p.origin} ${p.shortDescription} ${p.productType}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'price-asc') return a.price - b.price;
      if (sortBy === 'price-desc') return b.price - a.price;
      if (sortBy === 'rating') return b.rating - a.rating;
      return b.popularScore - a.popularScore;
    });
  }, [products, selectedCategory, selectedSubcategory, selectedType, maxPrice, inStockOnly, searchQuery, sortBy]);

  const resetFilters = () => {
    if (!showCategoryHeader) setSelectedCategory('all');
    setSelectedSubcategory('all');
    setSelectedType('all');
    setMaxPrice(2000);
    setInStockOnly(false);
    onSearchChange('');
  };

  return (
    <section id="featured-products" className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
      {/* Category Page Editorial Header */}
      {showCategoryHeader && activeCategoryObj ? (
        <div className="mb-10 pb-8 border-b border-[#9FD1A6]/18 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7">
            <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[#D7A84B]">
              KISAN Category · {activeCategoryObj.marathiLabel}
            </p>
            <h1 className="mt-2 font-display text-4xl sm:text-6xl font-semibold text-[#EFF7F0] tracking-tight">
              {activeCategoryObj.name}
            </h1>
            <p className="mt-3 text-base text-[#CBE5CE]/88 max-w-2xl leading-relaxed">
              {activeCategoryObj.description}
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setSelectedSubcategory('all')}
                className={`min-h-[38px] px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                  selectedSubcategory === 'all'
                    ? 'bg-[#4F8A45] text-[#EFF7F0]'
                    : 'bg-[#123D2A]/60 backdrop-blur-sm text-[#CBE5CE] border border-[#9FD1A6]/22 hover:bg-[#195037]'
                }`}
              >
                All {activeCategoryObj.name}
              </button>
              {activeCategoryObj.subcategories.map((sub) => (
                <button
                  key={sub}
                  type="button"
                  onClick={() => setSelectedSubcategory(sub)}
                  className={`min-h-[38px] px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                    selectedSubcategory === sub
                      ? 'bg-[#4F8A45] text-[#EFF7F0]'
                      : 'bg-[#123D2A]/60 backdrop-blur-sm text-[#CBE5CE] border border-[#9FD1A6]/22 hover:bg-[#195037]'
                  }`}
                >
                  {sub}
                </button>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="aspect-[4/3] rounded-xl overflow-hidden border border-[#9FD1A6]/22">
              <ResilientMedia
                src={activeCategoryObj.image}
                alt={activeCategoryObj.name}
                motif={activeCategoryObj.botanicalMotif}
                fallbackLabel={activeCategoryObj.name}
                className="w-full h-full"
              />
            </div>
          </div>
        </div>
      ) : (
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
          <div>
            <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[#D7A84B]">
              Direct Farm & Nursery Marketplace
            </p>
            <h2 className="mt-2 font-display text-3xl sm:text-5xl font-semibold text-[#EFF7F0] tracking-tight text-balance">
              Featured Farm Essentials
            </h2>
          </div>
          <p className="text-sm text-[#CBE5CE]/85 max-w-md">
            Tested germination, verified nursery grafts, and living organic soil nutrition delivered across India.
          </p>
        </div>
      )}

      {/* Search, Sort & Filter Translucent Green Toolbar */}
      <div className="bg-[#123D2A]/55 backdrop-blur-md border border-[#9FD1A6]/20 rounded-xl p-4 sm:p-5 mb-8">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {!showCategoryHeader && (
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0">
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('all');
                  setSelectedSubcategory('all');
                }}
                className={`min-h-[38px] px-3.5 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  selectedCategory === 'all'
                    ? 'bg-[#4F8A45] text-[#EFF7F0]'
                    : 'text-[#CBE5CE] hover:bg-[#195037]/70'
                }`}
              >
                All
              </button>
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.slug}
                  type="button"
                  onClick={() => {
                    setSelectedCategory(cat.slug);
                    setSelectedSubcategory('all');
                  }}
                  className={`min-h-[38px] px-3.5 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    selectedCategory === cat.slug
                      ? 'bg-[#4F8A45] text-[#EFF7F0]'
                      : 'text-[#CBE5CE] hover:bg-[#195037]/70'
                  }`}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          )}

          {/* Search & Controls */}
          <div className="flex flex-wrap items-center gap-2.5 flex-1 lg:justify-end">
            <div className="relative flex-1 min-w-[200px] max-w-xs">
              <Search className="w-4 h-4 text-[#A7D3AD] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search products or origins..."
                className="w-full min-h-[40px] pl-9 pr-3 text-xs sm:text-sm bg-[#0C291C]/70 border border-[#9FD1A6]/25 rounded-md text-[#EFF7F0] placeholder:text-[#A7D3AD]/60 focus:outline-none focus:border-[#D7A84B]"
              />
            </div>

            <select
              aria-label="Sort products"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              className="min-h-[40px] px-3 text-xs font-medium bg-[#0C291C]/75 border border-[#9FD1A6]/25 rounded-md text-[#EFF7F0] focus:outline-none focus:border-[#D7A84B] cursor-pointer"
            >
              <option value="popular">Sort: Popularity</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating">Top Rated</option>
            </select>

            <button
              type="button"
              onClick={() => setFiltersExpanded((v) => !v)}
              className={`min-h-[40px] px-3.5 flex items-center gap-1.5 text-xs font-medium border rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                filtersExpanded
                  ? 'bg-[#4F8A45] text-[#EFF7F0] border-[#4F8A45]'
                  : 'bg-[#0C291C]/65 text-[#EFF7F0] border-[#9FD1A6]/25 hover:border-[#D7A84B]'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Filters</span>
            </button>
          </div>
        </div>

        {/* Expandable Advanced Filters */}
        {filtersExpanded && (
          <div className="mt-4 pt-4 border-t border-[#9FD1A6]/15 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#A7D3AD] mb-1.5">
                Product Type
              </label>
              <select
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value as 'all' | ProductTypeTag)}
                className="w-full min-h-[40px] px-3 text-xs bg-[#0C291C]/80 border border-[#9FD1A6]/25 rounded-md text-[#EFF7F0]"
              >
                {PRODUCT_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type === 'all' ? 'All Product Types' : type}
                  </option>
                ))}
              </select>
            </div>

            {activeCategoryObj && (
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#A7D3AD] mb-1.5">
                  Subcategory
                </label>
                <select
                  value={selectedSubcategory}
                  onChange={(e) => setSelectedSubcategory(e.target.value)}
                  className="w-full min-h-[40px] px-3 text-xs bg-[#0C291C]/80 border border-[#9FD1A6]/25 rounded-md text-[#EFF7F0]"
                >
                  <option value="all">All {activeCategoryObj.name}</option>
                  {activeCategoryObj.subcategories.map((sub) => (
                    <option key={sub} value={sub}>
                      {sub}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <div className="flex justify-between text-[11px] font-semibold uppercase tracking-wider text-[#A7D3AD] mb-1.5">
                <span>Max Price</span>
                <span className="tabular-nums text-[#EFF7F0]">Up to ₹{maxPrice.toLocaleString('en-IN')}</span>
              </div>
              <input
                type="range"
                min={150}
                max={2000}
                step={50}
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                className="w-full accent-[#D7A84B] cursor-pointer"
              />
            </div>

            <div className="flex items-center justify-between gap-3">
              <label className="inline-flex items-center gap-2 text-xs font-medium text-[#EFF7F0] cursor-pointer">
                <input
                  type="checkbox"
                  checked={inStockOnly}
                  onChange={(e) => setInStockOnly(e.target.checked)}
                  className="w-4 h-4 accent-[#4F8A45] rounded"
                />
                <span>In Stock Only</span>
              </label>

              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#A7D3AD] hover:text-[#EFF7F0] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Results Count */}
      <div className="mb-6 flex items-center justify-between text-xs text-[#A7D3AD]">
        <span className="tabular-nums">
          Showing {filteredProducts.length} {filteredProducts.length === 1 ? 'product' : 'products'}
          {searchQuery ? ` matching “${searchQuery}”` : ''}
        </span>
        {(selectedCategory !== 'all' || selectedSubcategory !== 'all' || searchQuery || selectedType !== 'all' || inStockOnly || maxPrice < 2000) && (
          <button
            type="button"
            onClick={resetFilters}
            className="font-medium text-[#D7A84B] underline underline-offset-4 cursor-pointer"
          >
            Clear active filters
          </button>
        )}
      </div>

      {/* Product Grid */}
      {filteredProducts.length === 0 ? (
        <div className="bg-[#123D2A]/55 backdrop-blur-md border border-[#9FD1A6]/20 rounded-xl p-12 text-center">
          <p className="font-display text-2xl text-[#EFF7F0]">No matching harvests or supplies found</p>
          <p className="mt-2 text-sm text-[#CBE5CE]/80">
            Try broadening your price range or clearing category filters to explore our full Maharashtra catalog.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-6 min-h-[42px] px-6 py-2.5 bg-[#4F8A45] text-[#EFF7F0] text-xs font-semibold uppercase tracking-wider rounded-md hover:bg-[#5EA152] transition-colors cursor-pointer"
          >
            Show All Products
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {filteredProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              isWishlisted={wishlistIds.includes(product.id)}
              onToggleWishlist={onToggleWishlist}
              onAddToCart={onAddToCart}
              onViewDetails={onViewDetails}
            />
          ))}
        </div>
      )}
    </section>
  );
};
