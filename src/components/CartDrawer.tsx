import React from 'react';
import { X, Trash2, ShoppingBag, ArrowRight } from 'lucide-react';
import { ProductItem } from '../data/catalog';
import { ResilientMedia } from './BotanicalVisuals';

export interface CartEntry {
  productId: string;
  variant: string;
  quantity: number;
}

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartEntry[];
  products: ProductItem[];
  onUpdateQty: (productId: string, variant: string, delta: number) => void;
  onRemoveItem: (productId: string, variant: string) => void;
  onCheckout: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  onClose,
  items,
  products,
  onUpdateQty,
  onRemoveItem,
  onCheckout,
}) => {
  if (!isOpen) return null;

  const resolved = items
    .map((entry) => {
      const product = products.find((p) => p.id === entry.productId);
      return product ? { ...entry, product } : null;
    })
    .filter((x): x is CartEntry & { product: ProductItem } => x !== null);

  const subtotal = resolved.reduce((acc, item) => acc + item.product.price * item.quantity, 0);
  const shippingFee = subtotal === 0 ? 0 : subtotal >= 999 ? 0 : 79;
  const total = subtotal + shippingFee;
  const freeShippingRemaining = Math.max(0, 999 - subtotal);

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="Shopping Cart">
      <div className="fixed inset-0 bg-[#061810]/55 backdrop-blur-xs" onClick={onClose} />

      <div className="relative z-10 w-full max-w-md bg-[#0D2D20]/88 backdrop-blur-xl text-[#EFF7F0] h-full flex flex-col shadow-2xl border-l border-[#9FD1A6]/22">
        {/* Header */}
        <div className="px-6 py-5 border-b border-[#9FD1A6]/18 flex items-center justify-between">
          <div>
            <h2 className="font-display text-2xl font-semibold text-[#EFF7F0]">Your Farm Basket</h2>
            <p className="text-xs text-[#A7D3AD] tabular-nums">
              {resolved.reduce((s, i) => s + i.quantity, 0)} items selected
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close cart"
            className="w-10 h-10 flex items-center justify-center rounded-md text-[#EFF7F0] hover:bg-[#195037]/70 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Free Shipping Meter */}
        {resolved.length > 0 && (
          <div className="px-6 py-3 bg-[#154530]/65 backdrop-blur-sm text-xs text-[#CBE5CE] border-b border-[#9FD1A6]/15">
            {freeShippingRemaining === 0 ? (
              <span className="font-medium text-[#8EE082]">
                Complimentary farm-gate shipping unlocked on this order.
              </span>
            ) : (
              <span className="tabular-nums">
                Add <strong className="text-[#EFF7F0]">₹{freeShippingRemaining.toLocaleString('en-IN')}</strong> more for free farm-gate shipping.
              </span>
            )}
          </div>
        )}

        {/* Shopping List Items floating on translucent green */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
          {resolved.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <ShoppingBag className="w-10 h-10 text-[#A7D3AD]/60 mb-3" />
              <p className="font-display text-2xl text-[#EFF7F0]">Your basket is empty</p>
              <p className="mt-1 text-xs text-[#CBE5CE]/80 max-w-xs">
                Explore heirloom seeds, living saplings, and organic fertilizers from Maharashtra growers.
              </p>
            </div>
          ) : (
            resolved.map(({ product, variant, quantity }) => (
              <div
                key={`${product.id}::${variant}`}
                className="flex gap-4 p-3.5 bg-[#164A33]/55 backdrop-blur-md border border-[#9FD1A6]/20 rounded-xl"
              >
                <div className="w-20 h-20 rounded-lg overflow-hidden shrink-0 bg-[#0E3122]/80">
                  <ResilientMedia
                    src={product.image}
                    alt={product.name}
                    motif={product.botanicalMotif}
                    className="w-full h-full"
                  />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-sm font-semibold text-[#F2F8F3] truncate">{product.name}</h3>
                    <button
                      type="button"
                      aria-label={`Remove ${product.name}`}
                      onClick={() => onRemoveItem(product.id, variant)}
                      className="text-[#A7D3AD] hover:text-[#D7A84B] p-1 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <p className="text-xs text-[#A7D3AD] truncate">{variant}</p>

                  <div className="mt-3 flex items-center justify-between">
                    <div className="inline-flex items-center border border-[#9FD1A6]/25 rounded bg-[#0B271B]/75">
                      <button
                        type="button"
                        aria-label="Decrease quantity"
                        onClick={() => onUpdateQty(product.id, variant, -1)}
                        className="w-7 h-7 text-xs font-semibold text-[#EFF7F0] hover:bg-[#195037] cursor-pointer"
                      >
                        −
                      </button>
                      <span className="w-7 text-center text-xs font-semibold text-[#EFF7F0] tabular-nums">{quantity}</span>
                      <button
                        type="button"
                        aria-label="Increase quantity"
                        onClick={() => onUpdateQty(product.id, variant, 1)}
                        className="w-7 h-7 text-xs font-semibold text-[#EFF7F0] hover:bg-[#195037] cursor-pointer"
                      >
                        +
                      </button>
                    </div>

                    <span className="text-sm font-bold text-[#F2F8F3] tabular-nums">
                      ₹{(product.price * quantity).toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer Totals */}
        {resolved.length > 0 && (
          <div className="px-6 py-5 bg-[#0A2318]/85 backdrop-blur-md border-t border-[#9FD1A6]/18 space-y-3">
            <div className="flex justify-between text-xs text-[#A7D3AD] tabular-nums">
              <span>Subtotal</span>
              <span>₹{subtotal.toLocaleString('en-IN')}</span>
            </div>
            <div className="flex justify-between text-xs text-[#A7D3AD] tabular-nums">
              <span>Shipping</span>
              <span className={shippingFee === 0 ? 'text-[#8EE082] font-semibold' : ''}>
                {shippingFee === 0 ? 'FREE' : `₹${shippingFee}`}
              </span>
            </div>
            <div className="flex justify-between text-base font-bold text-[#F2F8F3] pt-2 border-t border-[#9FD1A6]/15 tabular-nums">
              <span>Total (INR)</span>
              <span>₹{total.toLocaleString('en-IN')}</span>
            </div>

            <button
              type="button"
              onClick={onCheckout}
              className="w-full min-h-[46px] mt-2 px-5 py-3 flex items-center justify-center gap-2 bg-[#4F8A45] text-[#EFF7F0] hover:bg-[#5EA152] text-xs font-semibold uppercase tracking-wider rounded-md transition-colors cursor-pointer"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
