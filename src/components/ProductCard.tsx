import React, { useState } from 'react';
import { Heart, ShoppingBag, Star, Check } from 'lucide-react';
import { ProductItem, CATEGORIES } from '../data/catalog';
import { ResilientMedia } from './BotanicalVisuals';

interface ProductCardProps {
  product: ProductItem;
  isWishlisted: boolean;
  onToggleWishlist: (productId: string) => void;
  onAddToCart: (product: ProductItem, variant: string) => void;
  onViewDetails: (productId: string) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  isWishlisted,
  onToggleWishlist,
  onAddToCart,
  onViewDetails,
}) => {
  const [justAdded, setJustAdded] = useState(false);

  const categoryName = CATEGORIES.find((c) => c.slug === product.category)?.name || product.category;
  const discountPct =
    product.originalPrice && product.originalPrice > product.price
      ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
      : 0;

  const handleAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (product.stock <= 0) return;
    onAddToCart(product, product.variants[0] || product.unit);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1200);
  };

  return (
    <article className="group flex flex-col bg-[#123D2A]/55 backdrop-blur-md border border-[#9FD1A6]/22 rounded-xl overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#174B34]/70 hover:border-[#D7A84B]/45 hover:shadow-[0_14px_32px_rgba(6,24,16,0.38)]">
      {/* Product Image / Botanical Canvas */}
      <div
        onClick={() => onViewDetails(product.id)}
        className="relative aspect-[4/3] w-full overflow-hidden cursor-pointer bg-[#0E3122]/70"
      >
        <ResilientMedia
          src={product.image}
          alt={product.name}
          motif={product.botanicalMotif}
          fallbackLabel={product.subcategory}
          className="w-full h-full group-hover:scale-[1.03] transition-transform duration-500"
        />

        {/* Wishlist Button */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleWishlist(product.id);
          }}
          aria-label={isWishlisted ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
          className="absolute top-3 right-3 w-10 h-10 flex items-center justify-center rounded-full bg-[#0C291C]/75 backdrop-blur-md border border-[#9FD1A6]/30 text-[#EFF7F0] hover:bg-[#4F8A45] transition-colors cursor-pointer shadow-sm"
        >
          <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-[#D7A84B] text-[#D7A84B]' : ''}`} />
        </button>
      </div>

      {/* Card Body with Floating Transparent Typography */}
      <div className="flex-1 flex flex-col p-5">
        <div className="flex items-center gap-1.5 text-[11px] font-medium tracking-wider uppercase text-[#A7D3AD] truncate">
          <span>{categoryName}</span>
          <span aria-hidden="true">·</span>
          <span className="truncate">{product.subcategory}</span>
          <span aria-hidden="true">·</span>
          <span className={product.stock > 0 ? 'text-[#8EE082]' : 'text-[#D7A84B]'}>
            {product.stock > 0 ? 'In Stock' : 'Sold Out'}
          </span>
        </div>

        <h3
          onClick={() => onViewDetails(product.id)}
          className="mt-2 font-sans text-base font-semibold text-[#F2F8F3] leading-snug cursor-pointer hover:text-[#D7A84B] transition-colors line-clamp-1"
        >
          {product.name}
        </h3>

        <p className="mt-1.5 text-[13px] text-[#CBE5CE]/85 leading-relaxed line-clamp-2 flex-1">
          {product.shortDescription}
        </p>

        {/* Origin & Rating */}
        <div className="mt-3 flex items-center justify-between text-xs text-[#A7D3AD]">
          <span className="truncate max-w-[58%]">{product.origin}</span>
          <span className="inline-flex items-center gap-1 font-medium text-[#F2F8F3] tabular-nums shrink-0">
            <Star className="w-3.5 h-3.5 fill-[#D7A84B] text-[#D7A84B]" />
            <span>{product.rating.toFixed(1)}</span>
            <span className="text-[#CBE5CE]/65">({product.reviewCount})</span>
          </span>
        </div>

        {/* Price Baseline */}
        <div className="mt-4 pt-4 border-t border-[#9FD1A6]/15 flex items-baseline justify-between gap-2">
          <div className="flex items-baseline gap-2 tabular-nums">
            <span className="text-lg font-bold text-[#F2F8F3]">₹{product.price.toLocaleString('en-IN')}</span>
            {product.originalPrice && product.originalPrice > product.price && (
              <>
                <span className="text-xs text-[#A7D3AD]/70 line-through">
                  ₹{product.originalPrice.toLocaleString('en-IN')}
                </span>
                <span className="text-xs font-semibold text-[#8EE082]">{discountPct}% off</span>
              </>
            )}
          </div>
          <span className="text-[11px] text-[#B8DAB9] truncate max-w-[110px]">{product.unit}</span>
        </div>

        {/* Actions */}
        <div className="mt-4 flex items-center gap-2">
          <button
            type="button"
            disabled={product.stock <= 0}
            onClick={handleAdd}
            className={`flex-1 min-h-[42px] px-4 py-2 flex items-center justify-center gap-2 text-xs font-semibold tracking-wide uppercase rounded-md transition-colors cursor-pointer whitespace-nowrap disabled:opacity-45 disabled:cursor-not-allowed ${
              justAdded
                ? 'bg-[#5FA854] text-[#F4FAF5]'
                : 'bg-[#4F8A45]/88 text-[#F4FAF5] hover:bg-[#5EA152]'
            }`}
          >
            {justAdded ? (
              <>
                <Check className="w-4 h-4" />
                <span>Added</span>
              </>
            ) : (
              <>
                <ShoppingBag className="w-3.5 h-3.5" />
                <span>{product.stock > 0 ? 'Add to Cart' : 'Out of Stock'}</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => onViewDetails(product.id)}
            className="min-h-[42px] px-3.5 py-2 text-xs font-medium text-[#EFF7F0] bg-[#0E3122]/45 border border-[#9FD1A6]/28 hover:border-[#D7A84B] hover:text-[#D7A84B] rounded-md transition-colors cursor-pointer whitespace-nowrap"
          >
            View Details
          </button>
        </div>
      </div>
    </article>
  );
};
