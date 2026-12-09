import React, { useState } from 'react';
import { ArrowLeft, Heart, ShoppingBag, Star, Check, ShieldCheck, Truck, Sprout } from 'lucide-react';
import { ProductItem, CATEGORIES } from '../data/catalog';
import { ResilientMedia } from './BotanicalVisuals';
import { ProductCard } from './ProductCard';

interface ProductDetailViewProps {
  product: ProductItem;
  allProducts: ProductItem[];
  isWishlisted: boolean;
  onToggleWishlist: (id: string) => void;
  onAddToCart: (product: ProductItem, variant: string, qty: number) => void;
  onBuyNow: (product: ProductItem, variant: string, qty: number) => void;
  onBack: () => void;
  onViewDetails: (id: string) => void;
}

export const ProductDetailView: React.FC<ProductDetailViewProps> = ({
  product,
  allProducts,
  isWishlisted,
  onToggleWishlist,
  onAddToCart,
  onBuyNow,
  onBack,
  onViewDetails,
}) => {
  const [selectedVariant, setSelectedVariant] = useState(product.variants[0] || product.unit);
  const [qty, setQty] = useState(1);
  const [addedFeedback, setAddedFeedback] = useState(false);

  const categoryName = CATEGORIES.find((c) => c.slug === product.category)?.name || product.category;
  const discountPct =
    product.originalPrice && product.originalPrice > product.price
      ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
      : 0;

  const related = allProducts
    .filter((p) => p.category === product.category && p.id !== product.id)
    .slice(0, 3);

  const handleAdd = () => {
    if (product.stock <= 0) return;
    onAddToCart(product, selectedVariant, qty);
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 1400);
  };

  return (
    <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#A7D3AD] hover:text-[#EFF7F0] mb-8 cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Marketplace</span>
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
        {/* Left: Sticky Product Media */}
        <div className="lg:col-span-6 lg:sticky lg:top-24">
          <div className="aspect-[4/3] rounded-2xl overflow-hidden border border-[#9FD1A6]/22 bg-[#0E3122]/70">
            <ResilientMedia
              src={product.image}
              alt={product.name}
              motif={product.botanicalMotif}
              fallbackLabel={product.origin}
              className="w-full h-full"
            />
          </div>

          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 bg-[#123D2A]/55 backdrop-blur-md border border-[#9FD1A6]/20 rounded-xl">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[#D7A84B]">
                Soil & Climate Tip
              </div>
              <p className="mt-1.5 text-xs sm:text-sm text-[#CBE5CE]/90 leading-relaxed">
                {product.soilTip}
              </p>
            </div>
            <div className="p-4 bg-[#123D2A]/55 backdrop-blur-md border border-[#9FD1A6]/20 rounded-xl">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[#D7A84B]">
                Application Guide
              </div>
              <p className="mt-1.5 text-xs sm:text-sm text-[#CBE5CE]/90 leading-relaxed">
                {product.usageGuide}
              </p>
            </div>
          </div>
        </div>

        {/* Right: Contiguous Purchase Module */}
        <div className="lg:col-span-6 bg-[#123D2A]/60 backdrop-blur-md border border-[#9FD1A6]/22 rounded-2xl p-6 sm:p-8">
          <div className="flex flex-wrap items-center gap-2 text-xs font-medium uppercase tracking-wider text-[#A7D3AD]">
            <span>{categoryName}</span>
            <span aria-hidden="true">·</span>
            <span>{product.subcategory}</span>
            <span aria-hidden="true">·</span>
            <span>{product.productType}</span>
          </div>

          <h1 className="mt-2 font-display text-3xl sm:text-5xl font-semibold text-[#EFF7F0] leading-tight">
            {product.name}
          </h1>

          <div className="mt-3 flex flex-wrap items-center gap-4 text-xs sm:text-sm text-[#A7D3AD]">
            <span>Origin: {product.origin}</span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1 font-semibold text-[#EFF7F0] tabular-nums">
              <Star className="w-4 h-4 fill-[#D7A84B] text-[#D7A84B]" />
              <span>{product.rating.toFixed(1)}</span>
              <span className="font-normal text-[#CBE5CE]/75">({product.reviewCount} grower reviews)</span>
            </span>
          </div>

          {/* Price & Availability */}
          <div className="mt-6 pt-6 border-t border-[#9FD1A6]/18 flex flex-wrap items-baseline justify-between gap-4">
            <div className="flex items-baseline gap-3 tabular-nums">
              <span className="text-3xl font-bold text-[#F2F8F3]">
                ₹{product.price.toLocaleString('en-IN')}
              </span>
              {product.originalPrice && product.originalPrice > product.price && (
                <>
                  <span className="text-base text-[#A7D3AD]/70 line-through">
                    ₹{product.originalPrice.toLocaleString('en-IN')}
                  </span>
                  <span className="text-sm font-semibold text-[#8EE082]">Save {discountPct}%</span>
                </>
              )}
            </div>
            <span
              className={`text-xs font-semibold uppercase tracking-wider tabular-nums ${
                product.stock > 0 ? 'text-[#8EE082]' : 'text-[#D7A84B]'
              }`}
            >
              {product.stock > 0 ? `In Stock (${product.stock} available)` : 'Currently Out of Stock'}
            </span>
          </div>

          <p className="mt-5 text-sm sm:text-base text-[#CBE5CE]/90 leading-relaxed">
            {product.description}
          </p>

          {/* Pack / Variant Selector */}
          <div className="mt-6">
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#A7D3AD] mb-2">
              Select Pack Size / Option
            </label>
            <div className="flex flex-wrap gap-2">
              {product.variants.map((variant) => (
                <button
                  key={variant}
                  type="button"
                  onClick={() => setSelectedVariant(variant)}
                  className={`min-h-[40px] px-4 py-2 text-xs font-medium rounded-md border transition-colors cursor-pointer ${
                    selectedVariant === variant
                      ? 'bg-[#4F8A45] text-[#EFF7F0] border-[#4F8A45]'
                      : 'bg-[#0C291C]/65 text-[#CBE5CE] border-[#9FD1A6]/25 hover:border-[#D7A84B]'
                  }`}
                >
                  {variant}
                </button>
              ))}
            </div>
          </div>

          {/* Quantity & Action Buttons */}
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <div className="inline-flex items-center border border-[#9FD1A6]/25 bg-[#0C291C]/70 rounded-md">
              <button
                type="button"
                aria-label="Decrease quantity"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                className="w-10 h-11 text-base font-semibold text-[#EFF7F0] hover:bg-[#195037] cursor-pointer"
              >
                −
              </button>
              <span className="w-10 text-center text-sm font-semibold tabular-nums text-[#EFF7F0]">{qty}</span>
              <button
                type="button"
                aria-label="Increase quantity"
                onClick={() => setQty((q) => Math.min(Math.max(1, product.stock), q + 1))}
                className="w-10 h-11 text-base font-semibold text-[#EFF7F0] hover:bg-[#195037] cursor-pointer"
              >
                +
              </button>
            </div>

            <button
              type="button"
              disabled={product.stock <= 0}
              onClick={handleAdd}
              className="flex-1 min-w-[160px] min-h-[44px] px-6 py-3 flex items-center justify-center gap-2 bg-[#4F8A45] text-[#EFF7F0] hover:bg-[#5EA152] text-xs font-semibold uppercase tracking-wider rounded-md transition-colors cursor-pointer disabled:opacity-45"
            >
              {addedFeedback ? <Check className="w-4 h-4" /> : <ShoppingBag className="w-4 h-4" />}
              <span>{addedFeedback ? 'Added to Cart' : 'Add to Cart'}</span>
            </button>

            <button
              type="button"
              disabled={product.stock <= 0}
              onClick={() => onBuyNow(product, selectedVariant, qty)}
              className="min-h-[44px] px-5 py-3 bg-[#D7A84B] text-[#092117] hover:bg-[#E4B85E] text-xs font-semibold uppercase tracking-wider rounded-md transition-colors cursor-pointer disabled:opacity-45"
            >
              Buy Now
            </button>

            <button
              type="button"
              onClick={() => onToggleWishlist(product.id)}
              aria-label="Toggle wishlist"
              className="min-h-[44px] min-w-[44px] flex items-center justify-center border border-[#9FD1A6]/25 bg-[#0C291C]/65 hover:bg-[#195037] rounded-md cursor-pointer"
            >
              <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-[#D7A84B] text-[#D7A84B]' : 'text-[#EFF7F0]'}`} />
            </button>
          </div>

          <div className="mt-8 pt-6 border-t border-[#9FD1A6]/18 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs text-[#CBE5CE]/88">
            <div className="flex items-start gap-2">
              <ShieldCheck className="w-4 h-4 text-[#8EE082] shrink-0 mt-0.5" />
              <span>Lab-tested & nursery hardened stock</span>
            </div>
            <div className="flex items-start gap-2">
              <Truck className="w-4 h-4 text-[#8EE082] shrink-0 mt-0.5" />
              <span>Free farm-gate shipping above ₹999</span>
            </div>
            <div className="flex items-start gap-2">
              <Sprout className="w-4 h-4 text-[#8EE082] shrink-0 mt-0.5" />
              <span>Best Season: {product.season}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Related Products */}
      {related.length > 0 && (
        <div className="mt-16 pt-12 border-t border-[#9FD1A6]/18">
          <h2 className="font-display text-3xl font-semibold text-[#EFF7F0] mb-8">
            More in {categoryName}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {related.map((item) => (
              <ProductCard
                key={item.id}
                product={item}
                isWishlisted={false}
                onToggleWishlist={onToggleWishlist}
                onAddToCart={(p, v) => onAddToCart(p, v, 1)}
                onViewDetails={onViewDetails}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
