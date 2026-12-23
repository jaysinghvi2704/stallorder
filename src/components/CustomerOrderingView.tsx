import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  Calendar,
  MapPin,
  Minus,
  Plus,
  Search,
  ShoppingBag,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import type { MenuItem, OrderRecord, PublicConfig } from '../shared/types.ts';
import { fetchJson } from '../lib/apiClient.ts';
import { HERO_FOOD_CORNER_IMAGE, MenuArtwork } from './MenuArtwork.tsx';
import { CarnivalBuntingDivider, EmptyCartIllustration } from './FoodCornerIllustrations.tsx';
import { CheckoutView, type CartEntry } from './CheckoutView.tsx';
import { OrderConfirmationView } from './OrderConfirmationView.tsx';

interface CustomerOrderingViewProps {
  onOpenAdmin: () => void;
}

type ViewStep = 'menu' | 'checkout' | 'confirmation';

const CART_STORAGE_KEY = 'tfc_cart_v1';
const LAST_ORDER_KEY = 'pbm6_last_customer_order';
const POPULAR_SLUGS = [
  'brownie-ice-cream',
  'flavoured-cold-coffee',
  'khakra-pizza',
  'mint-mojito-soda',
];

function createUuid(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

function loadSavedCart(): Record<string, number> {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    const cleaned: Record<string, number> = {};
    for (const [id, qty] of Object.entries(parsed as Record<string, unknown>)) {
      const n = Number(qty);
      if (id && Number.isInteger(n) && n > 0 && n <= 20) {
        cleaned[id] = n;
      }
    }
    return cleaned;
  } catch {
    return {};
  }
}

interface CartPanelContentProps {
  cartEntries: CartEntry[];
  cartCount: number;
  cartTotal: number;
  confirmClear: boolean;
  setConfirmClear: (value: boolean) => void;
  onUpdateQuantity: (itemId: string, delta: number) => void;
  onRemoveItem: (itemId: string) => void;
  onClearCart: () => void;
  onCheckout: () => void;
  onBrowseMenu: () => void;
}

function CartPanelContent({
  cartEntries,
  cartCount,
  cartTotal,
  confirmClear,
  setConfirmClear,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  onCheckout,
  onBrowseMenu,
}: CartPanelContentProps) {
  if (cartEntries.length === 0) {
    return (
      <div className="py-10 px-4 text-center flex flex-col items-center">
        <EmptyCartIllustration className="w-40 h-28" />
        <p className="font-display text-lg font-bold text-[#2B1810] mt-2">
          Your tray is empty
        </p>
        <p className="text-sm text-[#6B5347] mt-1 max-w-[240px]">
          Add fresh coffees, mojitos, brownies, or quick bites to get started.
        </p>
        <button
          type="button"
          onClick={onBrowseMenu}
          className="mt-5 min-h-[44px] px-5 rounded-xl bg-[#FDF8F0] hover:bg-[#F6EDE0] border border-[#E9DFD1] text-sm font-semibold text-[#2B1810] transition-colors"
        >
          Browse Menu
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#E9DFD1]">
        <span className="font-mono tabular-nums text-xs font-semibold text-[#6B5347]">
          {cartCount} {cartCount === 1 ? 'item' : 'items'} selected
        </span>
        {confirmClear ? (
          <div className="inline-flex items-center gap-2 text-xs">
            <span className="text-[#6B5347] font-medium">Clear all?</span>
            <button
              type="button"
              onClick={onClearCart}
              className="font-bold text-red-700 hover:underline min-h-[32px] px-1"
            >
              Yes
            </button>
            <button
              type="button"
              onClick={() => setConfirmClear(false)}
              className="font-semibold text-[#6B5347] hover:text-[#2B1810] min-h-[32px] px-1"
            >
              No
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirmClear(true)}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#6B5347] hover:text-red-700 transition-colors min-h-[32px]"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear</span>
          </button>
        )}
      </div>

      <ul className="divide-y divide-[#F0E6D8] overflow-y-auto max-h-[48vh] lg:max-h-[42vh] pr-1">
        {cartEntries.map(({ item, quantity, lineTotal }) => (
          <li key={item.id} className="py-3.5 flex items-center justify-between gap-3">
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-[#2B1810] leading-snug line-clamp-1">
                {item.name}
              </p>
              <div className="flex items-center gap-2 mt-0.5">
                <span className="font-mono tabular-nums text-xs text-[#6B5347]">
                  ₹{item.price} each
                </span>
                <button
                  type="button"
                  onClick={() => onRemoveItem(item.id)}
                  className="text-[11px] font-medium text-[#8C7567] hover:text-red-700 underline underline-offset-2"
                >
                  Remove
                </button>
              </div>
            </div>

            <div className="flex flex-col items-end gap-1.5 shrink-0">
              <div className="inline-flex items-center rounded-lg border border-[#D8CBB8] bg-[#FDF8F0] overflow-hidden">
                <button
                  type="button"
                  aria-label={`Decrease ${item.name}`}
                  onClick={() => onUpdateQuantity(item.id, -1)}
                  className="w-8 h-8 flex items-center justify-center text-[#2B1810] hover:bg-[#EFE3D2] transition-colors"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="w-7 text-center font-mono tabular-nums text-xs font-bold text-[#2B1810]">
                  {quantity}
                </span>
                <button
                  type="button"
                  aria-label={`Increase ${item.name}`}
                  onClick={() => onUpdateQuantity(item.id, 1)}
                  className="w-8 h-8 flex items-center justify-center text-[#2B1810] hover:bg-[#EFE3D2] transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
              <span className="font-mono tabular-nums text-xs font-bold text-[#2B1810]">
                ₹{lineTotal}
              </span>
            </div>
          </li>
        ))}
      </ul>

      <div className="pt-4 mt-auto border-t border-[#E9DFD1] space-y-3">
        <div className="flex items-baseline justify-between">
          <span className="text-sm font-medium text-[#6B5347]">Total</span>
          <span className="font-mono tabular-nums text-2xl font-bold text-[#2B1810]">
            ₹{cartTotal}
          </span>
        </div>
        <button
          type="button"
          onClick={onCheckout}
          className="w-full min-h-[48px] rounded-xl bg-[#C85F1E] hover:bg-[#A84D15] active:scale-[0.99] text-white font-display font-bold text-sm shadow-[0_6px_16px_rgba(200,95,30,0.24)] transition-all inline-flex items-center justify-center gap-2"
        >
          <span>Proceed to Checkout</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

interface MenuCardProps {
  item: MenuItem;
  qty: number;
  onAdd: (item: MenuItem) => void;
  onUpdateQty: (itemId: string, delta: number) => void;
  index?: number;
}

function MenuCard({ item, qty, onAdd, onUpdateQty, index = 0 }: MenuCardProps) {
  return (
    <motion.article
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.28, delay: Math.min(index * 0.04, 0.2), ease: [0.16, 1, 0.3, 1] }}
      className="group bg-white border border-[#E9DFD1] rounded-2xl overflow-hidden flex flex-col h-full shadow-[0_4px_18px_rgba(43,24,16,0.03)] hover:shadow-[0_12px_28px_rgba(43,24,16,0.08)] hover:border-[#D4C2AE] transition-all duration-200"
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden">
        <MenuArtwork item={item} className="w-full h-full" />
        {!item.isAvailable && (
          <div className="absolute inset-0 bg-[#2B1810]/60 backdrop-blur-[1px] flex items-center justify-center">
            <span className="text-xs font-bold uppercase tracking-[0.14em] text-[#FDF8F0]">
              Sold Out
            </span>
          </div>
        )}
      </div>

      <div className="p-4 sm:p-5 flex flex-col flex-1">
        <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#C85F1E]">
          {item.category}
        </p>
        <h3 className="font-display text-base sm:text-lg font-bold text-[#2B1810] leading-snug mt-1">
          {item.name}
        </h3>
        <p className="text-sm text-[#6B5347] leading-relaxed mt-1.5 line-clamp-2 flex-1">
          {item.description}
        </p>

        <div className="mt-4 pt-3.5 border-t border-[#F0E6D8] flex items-center justify-between gap-3">
          <span className="font-mono tabular-nums text-lg font-bold text-[#2B1810]">
            ₹{item.price}
          </span>

          {!item.isAvailable ? (
            <span className="text-xs font-semibold text-[#8C7567]">Unavailable</span>
          ) : qty === 0 ? (
            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              onClick={() => onAdd(item)}
              className="min-h-[44px] px-4 rounded-xl bg-[#2B1810] hover:bg-[#C85F1E] text-[#FDF8F0] text-sm font-semibold inline-flex items-center gap-1.5 transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Add</span>
            </motion.button>
          ) : (
            <div className="inline-flex items-center min-h-[44px] rounded-xl bg-[#C85F1E] text-white overflow-hidden shadow-[0_4px_12px_rgba(200,95,30,0.25)]">
              <button
                type="button"
                aria-label={`Remove one ${item.name}`}
                onClick={() => onUpdateQty(item.id, -1)}
                className="w-10 h-[44px] flex items-center justify-center hover:bg-[#A84D15] transition-colors"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="w-7 text-center font-mono tabular-nums text-sm font-bold">
                {qty}
              </span>
              <button
                type="button"
                aria-label={`Add one more ${item.name}`}
                onClick={() => onUpdateQty(item.id, 1)}
                className="w-10 h-[44px] flex items-center justify-center hover:bg-[#A84D15] transition-colors"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </motion.article>
  );
}

function MenuSkeletonGrid() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
      {Array.from({ length: 6 }).map((_, i) => (
        <div
          key={i}
          className="bg-white border border-[#E9DFD1] rounded-2xl overflow-hidden animate-pulse"
        >
          <div className="aspect-[4/3] bg-[#F0E6D8]" />
          <div className="p-5 space-y-3">
            <div className="h-3 w-16 bg-[#F0E6D8] rounded" />
            <div className="h-5 w-3/4 bg-[#E9DFD1] rounded" />
            <div className="h-3.5 w-full bg-[#F0E6D8] rounded" />
            <div className="pt-3 flex items-center justify-between">
              <div className="h-6 w-12 bg-[#E9DFD1] rounded" />
              <div className="h-10 w-24 bg-[#E9DFD1] rounded-xl" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export function CustomerOrderingView({ onOpenAdmin }: CustomerOrderingViewProps) {
  const [menu, setMenu] = useState<MenuItem[]>([]);
  const [loadingMenu, setLoadingMenu] = useState(true);
  const [menuError, setMenuError] = useState<string | null>(null);
  const [publicConfig, setPublicConfig] = useState<PublicConfig | null>(null);

  const [activeCategory, setActiveCategory] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [cart, setCart] = useState<Record<string, number>>(loadSavedCart);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
  const [viewStep, setViewStep] = useState<ViewStep>('menu');

  // Toast feedback on item add
  const [toastText, setToastText] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const [cartBump, setCartBump] = useState(0);

  // Checkout state
  const [customerName, setCustomerName] = useState('');
  const [customerMobile, setCustomerMobile] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'upi'>('cash');
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Reused on retry to prevent duplicate orders; regenerated on cart change or after confirmation
  const [idempotencyKey, setIdempotencyKey] = useState<string>(() => createUuid());
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(() => {
    try {
      const saved = sessionStorage.getItem(LAST_ORDER_KEY);
      return saved ? (JSON.parse(saved) as OrderRecord) : null;
    } catch {
      return null;
    }
  });

  async function loadMenu() {
    setLoadingMenu(true);
    setMenuError(null);
    try {
      const data = await fetchJson<{ items?: MenuItem[]; error?: string }>('/api/menu');
      if (!Array.isArray(data.items)) {
        throw new Error(data.error || 'Unable to load menu items.');
      }
      setMenu(data.items);
    } catch (err) {
      setMenuError(err instanceof Error ? err.message : 'Unable to connect to the stall menu.');
    } finally {
      setLoadingMenu(false);
    }
  }

  useEffect(() => {
    void loadMenu();
    fetchJson<PublicConfig>('/api/public-config')
      .then((cfg) => setPublicConfig(cfg))
      .catch(() => {
        // Optional UPI config failure should not block menu ordering
      });
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  // Persist cart in localStorage
  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // ignore storage errors
    }
  }, [cart]);

  // Prune cart entries if an item becomes unavailable after menu refresh
  useEffect(() => {
    if (menu.length === 0) return;
    const availableIds = new Set(menu.filter((m) => m.isAvailable).map((m) => m.id));
    setCart((prev) => {
      let changed = false;
      const next: Record<string, number> = {};
      for (const [id, qty] of Object.entries(prev)) {
        if (availableIds.has(id) && qty > 0) {
          next[id] = qty;
        } else {
          changed = true;
        }
      }
      return changed ? next : prev;
    });
  }, [menu]);

  const categories = useMemo(() => {
    const seen = new Set<string>();
    const ordered: string[] = [];
    for (const item of menu) {
      if (!seen.has(item.category)) {
        seen.add(item.category);
        ordered.push(item.category);
      }
    }
    return ordered;
  }, [menu]);

  const popularItems = useMemo(() => {
    if (menu.length === 0) return [];
    const bySlug = new Map(menu.map((m) => [m.slug, m]));
    const picks: MenuItem[] = [];
    for (const slug of POPULAR_SLUGS) {
      const found = bySlug.get(slug);
      if (found) picks.push(found);
    }
    if (picks.length < 4) {
      for (const item of menu) {
        if (picks.length >= 4) break;
        if (!picks.some((p) => p.id === item.id)) picks.push(item);
      }
    }
    return picks;
  }, [menu]);

  const filteredMenu = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return menu.filter((item) => {
      if (activeCategory !== 'ALL' && item.category !== activeCategory) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q)
      );
    });
  }, [menu, activeCategory, searchQuery]);

  const cartEntries = useMemo<CartEntry[]>(() => {
    const byId = new Map(menu.map((m) => [m.id, m]));
    return Object.entries(cart)
      .filter(([, qty]) => qty > 0)
      .map(([id, quantity]) => {
        const item = byId.get(id);
        if (!item) return null;
        return { item, quantity, lineTotal: item.price * quantity };
      })
      .filter((entry): entry is CartEntry => entry !== null);
  }, [cart, menu]);

  const cartCount = useMemo(
    () => cartEntries.reduce((sum, entry) => sum + entry.quantity, 0),
    [cartEntries],
  );

  const cartTotal = useMemo(
    () => cartEntries.reduce((sum, entry) => sum + entry.lineTotal, 0),
    [cartEntries],
  );

  function showToast(message: string) {
    setToastText(message);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastText(null), 1900);
  }

  function resetIdempotency() {
    setIdempotencyKey(createUuid());
  }

  function addItem(item: MenuItem) {
    if (!item.isAvailable) return;
    setCart((prev) => ({
      ...prev,
      [item.id]: Math.min(20, (prev[item.id] ?? 0) + 1),
    }));
    setCartBump((n) => n + 1);
    setConfirmClear(false);
    resetIdempotency();
    showToast(`Added ${item.name}`);
  }

  function updateQuantity(itemId: string, delta: number) {
    setCart((prev) => {
      const nextQty = (prev[itemId] ?? 0) + delta;
      if (nextQty <= 0) {
        const rest = { ...prev };
        delete rest[itemId];
        return rest;
      }
      return { ...prev, [itemId]: Math.min(20, nextQty) };
    });
    if (delta > 0) setCartBump((n) => n + 1);
    setConfirmClear(false);
    resetIdempotency();
  }

  function removeItem(itemId: string) {
    setCart((prev) => {
      const rest = { ...prev };
      delete rest[itemId];
      return rest;
    });
    resetIdempotency();
  }

  function clearCart() {
    setCart({});
    setConfirmClear(false);
    resetIdempotency();
  }

  function scrollToSection(id: string) {
    setDrawerOpen(false);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function openCheckout() {
    if (cartEntries.length === 0) return;
    setDrawerOpen(false);
    setFormError(null);
    setViewStep('checkout');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function handleCheckoutSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (submitting) return;
    setFormError(null);

    const trimmedName = customerName.trim();
    const cleanedMobile = customerMobile.replace(/\D/g, '');

    if (trimmedName.length < 2) {
      setFormError('Please enter your full name (at least 2 characters).');
      return;
    }
    if (!/^[6-9]\d{9}$/.test(cleanedMobile)) {
      setFormError('Please enter a valid 10-digit Indian mobile number starting with 6, 7, 8, or 9.');
      return;
    }
    if (cartEntries.length === 0) {
      setFormError('Your tray is empty. Please add at least one item.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = await fetchJson<{ order?: OrderRecord; error?: string }>('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName: trimmedName,
          customerMobile: cleanedMobile,
          paymentMethod,
          idempotencyKey,
          items: cartEntries.map(({ item, quantity }) => ({
            itemId: item.id,
            quantity,
          })),
        }),
      });

      if (!payload.order) {
        throw new Error(payload.error || 'Could not place your order. Please try again.');
      }

      setConfirmedOrder(payload.order);
      try {
        sessionStorage.setItem(LAST_ORDER_KEY, JSON.stringify(payload.order));
      } catch {
        // ignore storage errors
      }
      setCart({});
      setCustomerName('');
      setCustomerMobile('');
      resetIdempotency();
      setViewStep('confirmation');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Unable to submit order. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  function handleOrderMore() {
    setConfirmedOrder(null);
    try {
      sessionStorage.removeItem(LAST_ORDER_KEY);
    } catch {
      // ignore
    }
    setViewStep('menu');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  if (viewStep === 'confirmation' && confirmedOrder) {
    return <OrderConfirmationView order={confirmedOrder} onOrderMore={handleOrderMore} />;
  }

  if (viewStep === 'checkout') {
    return (
      <CheckoutView
        cartEntries={cartEntries}
        cartTotal={cartTotal}
        cartCount={cartCount}
        publicConfig={publicConfig}
        customerName={customerName}
        customerMobile={customerMobile}
        paymentMethod={paymentMethod}
        setCustomerName={setCustomerName}
        setCustomerMobile={setCustomerMobile}
        setPaymentMethod={setPaymentMethod}
        formError={formError}
        submitting={submitting}
        onBack={() => setViewStep('menu')}
        onSubmit={handleCheckoutSubmit}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#FDF8F0] text-[#2B1810]">
      {/* 3-zone sticky top navigation */}
      <header className="sticky top-0 z-30 bg-[#FDF8F0]/92 backdrop-blur-md border-b border-[#E9DFD1]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="flex flex-col leading-none shrink-0"
          >
            <span className="font-display font-extrabold text-base sm:text-lg tracking-tight text-[#2B1810] whitespace-nowrap">
              THE FOOD CORNER
            </span>
            <span className="text-[11px] font-medium text-[#C85F1E] mt-0.5 hidden sm:block">
              Good Food. Happy Moments.
            </span>
          </a>

          <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-6 text-sm font-semibold text-[#6B5347]">
            <button type="button" onClick={() => scrollToSection('popular')} className="hover:text-[#2B1810] transition-colors whitespace-nowrap">
              Popular
            </button>
            <button type="button" onClick={() => scrollToSection('menu')} className="hover:text-[#2B1810] transition-colors whitespace-nowrap">
              Menu
            </button>
            <button type="button" onClick={() => scrollToSection('fusion')} className="hover:text-[#2B1810] transition-colors whitespace-nowrap">
              Combo
            </button>
            <button type="button" onClick={onOpenAdmin} className="hover:text-[#C85F1E] transition-colors whitespace-nowrap">
              Admin
            </button>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenAdmin}
              className="md:hidden min-h-[40px] px-2.5 text-xs font-semibold text-[#6B5347] hover:text-[#2B1810] whitespace-nowrap"
            >
              Admin
            </button>
            <motion.button
              key={cartBump}
              type="button"
              initial={cartBump > 0 ? { scale: 0.94 } : false}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 420, damping: 20 }}
              onClick={() => setDrawerOpen(true)}
              aria-label={`Open tray with ${cartCount} items`}
              className="min-h-[44px] px-3.5 sm:px-4 rounded-xl bg-[#2B1810] hover:bg-[#3F2418] text-[#FDF8F0] text-sm font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap"
            >
              <ShoppingBag className="w-4 h-4 text-[#E6A23C]" />
              <span className="font-mono tabular-nums">{cartCount}</span>
              {cartTotal > 0 && (
                <span className="hidden sm:inline font-mono tabular-nums text-[#E6A23C]">
                  · ₹{cartTotal}
                </span>
              )}
            </motion.button>
          </div>
        </div>
      </header>

      <main id="top" className="pb-24 lg:pb-12">
        {/* Editorial split Hero */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 sm:pt-10 pb-10 sm:pb-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-stretch">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-6 flex flex-col justify-center"
            >
              <p className="text-xs sm:text-sm font-bold uppercase tracking-[0.14em] text-[#C85F1E]">
                Pushp Baal Mela 6.0
              </p>

              <h1
                className="font-display text-4xl sm:text-5xl lg:text-[3.5rem] font-extrabold tracking-tight leading-[1.06] text-[#2B1810] mt-3"
                style={{ textWrap: 'balance' }}
              >
                THE FOOD CORNER
              </h1>

              <p className="font-display text-xl sm:text-2xl font-medium text-[#C85F1E] mt-2">
                Good Food. Happy Moments.
              </p>

              <p className="text-base text-[#6B5347] leading-relaxed mt-4 max-w-lg">
                Fresh brownies with ice cream, frothy coffees, rich hot & cold cocoa, fizzy mojitos, and crunchy quick bites — crafted fresh for kids, parents, and friends at the carnival.
              </p>

              <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-sm text-[#6B5347]">
                <span className="inline-flex items-center gap-1.5 font-medium text-[#2B1810]">
                  <Calendar className="w-4 h-4 text-[#C85F1E]" />
                  9–10 January 2027
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-[#C85F1E]" />
                  Shri Devendra Dham, Udaipur, Rajasthan
                </span>
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.97 }}
                  onClick={() => scrollToSection('menu')}
                  className="min-h-[50px] px-7 rounded-xl bg-[#C85F1E] hover:bg-[#A84D15] text-white font-display font-bold text-base shadow-[0_8px_20px_rgba(200,95,30,0.28)] transition-colors inline-flex items-center gap-2"
                >
                  <span>Explore Menu</span>
                  <ArrowRight className="w-4 h-4" />
                </motion.button>

                <button
                  type="button"
                  onClick={() => (cartCount > 0 ? openCheckout() : scrollToSection('popular'))}
                  className="min-h-[50px] px-6 rounded-xl bg-white hover:bg-[#F6EDE0] border border-[#D8CBB8] text-[#2B1810] font-display font-bold text-base transition-colors"
                >
                  Order Now
                </button>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.48, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-6 relative rounded-3xl overflow-hidden border border-[#E9DFD1] shadow-[0_18px_46px_rgba(43,24,16,0.12)] min-h-[260px] sm:min-h-[340px] lg:min-h-[400px]"
            >
              <img
                src={HERO_FOOD_CORNER_IMAGE}
                alt="THE FOOD CORNER spread featuring brownies, iced coffee, mojitos, and crunchy nachos"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#2B1810]/55 via-transparent to-transparent" />
              <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-4 text-[#FDF8F0]">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#F7CE85]">
                    Freshly Made at the Stall
                  </p>
                  <p className="font-display text-lg sm:text-xl font-bold mt-0.5">
                    {menu.length > 0 ? `${menu.length} carnival favourites` : 'Desserts, Drinks & Quick Bites'}
                  </p>
                </div>
                {confirmedOrder && (
                  <button
                    type="button"
                    onClick={() => setViewStep('confirmation')}
                    className="text-xs font-mono tabular-nums font-bold underline underline-offset-4 text-[#F7CE85] hover:text-white shrink-0"
                  >
                    Last: {confirmedOrder.orderNumber}
                  </button>
                )}
              </div>
            </motion.div>
          </div>
        </section>

        <CarnivalBuntingDivider className="opacity-75" />

        {/* Popular items row */}
        {!loadingMenu && !menuError && popularItems.length > 0 && (
          <section id="popular" className="max-w-7xl mx-auto px-4 sm:px-6 pt-12 sm:pt-14 scroll-mt-20">
            <div className="flex items-end justify-between gap-4 mb-6">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#C85F1E] inline-flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Crowd Favourites</span>
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#2B1810] mt-1">
                  Popular Picks
                </h2>
              </div>
              <button
                type="button"
                onClick={() => scrollToSection('menu')}
                className="text-sm font-semibold text-[#C85F1E] hover:text-[#A84D15] whitespace-nowrap"
              >
                View full menu →
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {popularItems.map((item, idx) => (
                <MenuCard
                  key={item.id}
                  item={item}
                  qty={cart[item.id] ?? 0}
                  onAdd={addItem}
                  onUpdateQty={updateQuantity}
                  index={idx}
                />
              ))}
            </div>
          </section>
        )}

        {/* Full Menu + Sticky Desktop Cart Sidebar */}
        <section id="menu" className="max-w-7xl mx-auto px-4 sm:px-6 pt-14 sm:pt-16 scroll-mt-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-8 xl:col-span-9">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#C85F1E]">
                    Fresh • Delicious • Made With Care
                  </p>
                  <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#2B1810] mt-1">
                    Full Menu
                  </h2>
                </div>
                <p className="font-mono tabular-nums text-xs sm:text-sm text-[#6B5347]">
                  {loadingMenu
                    ? 'Loading menu...'
                    : `${filteredMenu.length} of ${menu.length} items`}
                </p>
              </div>

              {/* Search & Category Tabs */}
              <div className="flex flex-col sm:flex-row gap-3 mb-6">
                <div className="relative sm:w-72 shrink-0">
                  <Search className="w-4 h-4 text-[#8C7567] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="search"
                    aria-label="Search menu items"
                    placeholder="Search coffee, mojito, brownie..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full h-11 pl-10 pr-4 rounded-xl bg-white border border-[#E9DFD1] text-sm text-[#2B1810] placeholder:text-[#9A8476] focus:outline-none focus:ring-2 focus:ring-[#C85F1E] focus:border-[#C85F1E]"
                  />
                </div>

                <div
                  className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1"
                  role="tablist"
                  aria-label="Menu categories"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeCategory === 'ALL'}
                    onClick={() => setActiveCategory('ALL')}
                    className={`min-h-[44px] px-4 rounded-xl text-sm font-semibold whitespace-nowrap transition-colors border ${
                      activeCategory === 'ALL'
                        ? 'bg-[#2B1810] text-[#FDF8F0] border-[#2B1810]'
                        : 'bg-white text-[#6B5347] border-[#E9DFD1] hover:border-[#D4C2AE] hover:text-[#2B1810]'
                    }`}
                  >
                    All Items
                  </button>
                  {categories.map((category) => (
                    <button
                      key={category}
                      type="button"
                      role="tab"
                      aria-selected={activeCategory === category}
                      onClick={() => setActiveCategory(category)}
                      className={`min-h-[44px] px-4 rounded-xl text-sm font-semibold whitespace-nowrap transition-colors border ${
                        activeCategory === category
                          ? 'bg-[#2B1810] text-[#FDF8F0] border-[#2B1810]'
                          : 'bg-white text-[#6B5347] border-[#E9DFD1] hover:border-[#D4C2AE] hover:text-[#2B1810]'
                      }`}
                    >
                      {category}
                    </button>
                  ))}
                </div>
              </div>

              {/* Menu Grid / Loading / Error */}
              {loadingMenu ? (
                <MenuSkeletonGrid />
              ) : menuError ? (
                <div className="bg-white border border-red-200 rounded-2xl p-8 text-center">
                  <p className="font-display text-lg font-bold text-[#2B1810]">
                    Could not load the menu
                  </p>
                  <p className="text-sm text-[#6B5347] mt-1.5 max-w-md mx-auto">
                    {menuError}
                  </p>
                  <button
                    type="button"
                    onClick={() => void loadMenu()}
                    className="mt-5 min-h-[44px] px-6 rounded-xl bg-[#C85F1E] hover:bg-[#A84D15] text-white text-sm font-bold transition-colors"
                  >
                    Retry
                  </button>
                </div>
              ) : filteredMenu.length === 0 ? (
                <div className="bg-white border border-[#E9DFD1] rounded-2xl p-10 text-center">
                  <p className="font-display text-lg font-bold text-[#2B1810]">
                    No items match your search
                  </p>
                  <p className="text-sm text-[#6B5347] mt-1">
                    Try another keyword or switch back to all categories.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setActiveCategory('ALL');
                    }}
                    className="mt-4 min-h-[44px] px-5 rounded-xl bg-[#FDF8F0] border border-[#E9DFD1] text-sm font-semibold text-[#2B1810] hover:bg-[#F6EDE0]"
                  >
                    Show All Items
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                  {filteredMenu.map((item, idx) => (
                    <MenuCard
                      key={item.id}
                      item={item}
                      qty={cart[item.id] ?? 0}
                      onAdd={addItem}
                      onUpdateQty={updateQuantity}
                      index={idx}
                    />
                  ))}
                </div>
              )}
            </div>

            {/* Sticky Desktop Tray Sidebar */}
            <aside
              aria-label="Your order tray"
              className="hidden lg:flex lg:col-span-4 xl:col-span-3 flex-col sticky top-24 bg-white border border-[#E9DFD1] rounded-2xl p-5 shadow-[0_8px_28px_rgba(43,24,16,0.05)] max-h-[calc(100vh-7.5rem)]"
            >
              <div className="flex items-center gap-2 mb-3">
                <ShoppingBag className="w-5 h-5 text-[#C85F1E]" />
                <h2 className="font-display text-lg font-bold text-[#2B1810]">Your Tray</h2>
              </div>
              <CartPanelContent
                cartEntries={cartEntries}
                cartCount={cartCount}
                cartTotal={cartTotal}
                confirmClear={confirmClear}
                setConfirmClear={setConfirmClear}
                onUpdateQuantity={updateQuantity}
                onRemoveItem={removeItem}
                onClearCart={clearCart}
                onCheckout={openCheckout}
                onBrowseMenu={() => scrollToSection('menu')}
              />
            </aside>
          </div>
        </section>

        {/* Make Your Own Fusion pairing section */}
        <section id="fusion" className="max-w-7xl mx-auto px-4 sm:px-6 pt-16 sm:pt-20 scroll-mt-20">
          <div className="bg-[#2B1810] text-[#FDF8F0] rounded-3xl overflow-hidden border border-[#3E2419]">
            <CarnivalBuntingDivider className="opacity-90" />
            <div className="p-6 sm:p-10 lg:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-7">
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#E6A23C]">
                  Build Your Carnival Combo
                </p>
                <h2 className="font-display text-2xl sm:text-4xl font-bold tracking-tight mt-2">
                  Make Your Own Fusion
                </h2>
                <p className="text-sm sm:text-base text-[#E2D4C4] leading-relaxed mt-3 max-w-xl">
                  Mix and match your favourite drink with a warm brownie or crunchy quick bite at our exact menu prices — zero extra charges, zero hidden fees.
                </p>
              </div>
              <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3">
                {[
                  {
                    title: 'Sweet & Chilled',
                    pair: 'Brownie with Vanilla Ice Cream + Cold Coffee',
                    slugs: ['brownie-ice-cream', 'cold-coffee'],
                  },
                  {
                    title: 'Crunch & Fizz',
                    pair: 'Khakra Pizza + Mint Mojito (Soda)',
                    slugs: ['khakra-pizza', 'mint-mojito-soda'],
                  },
                ].map((combo) => {
                  const matched = combo.slugs
                    .map((s) => menu.find((m) => m.slug === s && m.isAvailable))
                    .filter((m): m is MenuItem => Boolean(m));
                  const comboTotal = matched.reduce((s, m) => s + m.price, 0);
                  return (
                    <div
                      key={combo.title}
                      className="rounded-2xl bg-[#3A2218] border border-[#513224] p-4 flex items-center justify-between gap-4"
                    >
                      <div className="min-w-0">
                        <p className="font-display font-bold text-sm text-[#F7CE85]">
                          {combo.title}
                        </p>
                        <p className="text-xs text-[#E2D4C4] mt-0.5 leading-snug">
                          {combo.pair}
                        </p>
                      </div>
                      <button
                        type="button"
                        disabled={matched.length === 0}
                        onClick={() => {
                          matched.forEach((m) => addItem(m));
                          showToast(`Added ${combo.title} combo`);
                        }}
                        className="min-h-[44px] px-4 rounded-xl bg-[#C85F1E] hover:bg-[#A84D15] text-white font-mono tabular-nums text-xs font-bold whitespace-nowrap shrink-0 transition-colors disabled:opacity-50"
                      >
                        {comboTotal > 0 ? `+ ₹${comboTotal}` : 'Add'}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Clean Footer */}
      <footer className="border-t border-[#E9DFD1] bg-[#F7EFE3] pb-24 lg:pb-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 flex flex-col sm:flex-row items-center sm:items-end justify-between gap-6 text-center sm:text-left">
          <div>
            <p className="font-display text-xl font-extrabold tracking-tight text-[#2B1810]">
              THE FOOD CORNER
            </p>
            <p className="text-sm font-medium text-[#C85F1E] mt-0.5">
              Good Food. Happy Moments.
            </p>
            <p className="text-xs text-[#6B5347] mt-2">
              Pushp Baal Mela 6.0 · 9–10 January 2027 · Shri Devendra Dham, Udaipur, Rajasthan
            </p>
          </div>
          <div className="sm:text-right">
            <p className="font-display text-lg font-bold text-[#2B1810]">Thank You!</p>
            <p className="text-xs text-[#6B5347] mt-0.5">
              Enjoy the flavours at Pushp Baal Mela 6.0
            </p>
          </div>
        </div>
      </footer>

      {/* Compact Mobile Sticky Bottom Cart Bar */}
      <AnimatePresence>
        {cartCount > 0 && !drawerOpen && (
          <motion.div
            initial={{ y: 72, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 72, opacity: 0 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="lg:hidden fixed bottom-0 left-0 right-0 z-40 px-3 pb-3 pt-2 pointer-events-none"
          >
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="pointer-events-auto w-full min-h-[54px] px-4 rounded-2xl bg-[#2B1810] text-[#FDF8F0] shadow-[0_10px_28px_rgba(43,24,16,0.34)] flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-2.5 text-sm">
                <ShoppingBag className="w-4 h-4 text-[#E6A23C]" />
                <span className="font-mono tabular-nums font-bold">
                  {cartCount} {cartCount === 1 ? 'item' : 'items'}
                </span>
                <span className="text-[#B8A291]">·</span>
                <span className="font-mono tabular-nums font-bold text-[#E6A23C]">
                  ₹{cartTotal}
                </span>
              </div>
              <span className="font-display font-bold text-sm inline-flex items-center gap-1">
                <span>View Tray</span>
                <ArrowRight className="w-4 h-4" />
              </span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Slide-over Cart Drawer (Desktop right panel / Mobile bottom sheet) */}
      <AnimatePresence>
        {drawerOpen && (
          <div className="fixed inset-0 z-50 flex items-end lg:items-stretch justify-end">
            <motion.button
              type="button"
              aria-label="Close tray backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setDrawerOpen(false)}
              className="absolute inset-0 bg-[#2B1810]/50 backdrop-blur-[2px]"
            />
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label="Your Order Tray"
              initial={{ y: '100%', x: 0 }}
              animate={{ y: 0, x: 0 }}
              exit={{ y: '100%', x: 0 }}
              transition={{ type: 'spring', stiffness: 360, damping: 32 }}
              className="relative w-full lg:max-w-md max-h-[85vh] lg:max-h-full bg-white rounded-t-3xl lg:rounded-t-none lg:rounded-l-3xl p-5 sm:p-6 shadow-2xl flex flex-col"
            >
              <div className="flex items-center justify-between pb-4 border-b border-[#E9DFD1] mb-3">
                <h2 className="font-display text-xl font-bold text-[#2B1810] flex items-center gap-2">
                  <ShoppingBag className="w-5 h-5 text-[#C85F1E]" />
                  <span>Your Tray</span>
                </h2>
                <button
                  type="button"
                  aria-label="Close tray"
                  onClick={() => setDrawerOpen(false)}
                  className="w-10 h-10 rounded-xl flex items-center justify-center text-[#6B5347] hover:bg-[#FDF8F0] hover:text-[#2B1810]"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <CartPanelContent
                cartEntries={cartEntries}
                cartCount={cartCount}
                cartTotal={cartTotal}
                confirmClear={confirmClear}
                setConfirmClear={setConfirmClear}
                onUpdateQuantity={updateQuantity}
                onRemoveItem={removeItem}
                onClearCart={clearCart}
                onCheckout={openCheckout}
                onBrowseMenu={() => scrollToSection('menu')}
              />
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Subtle add-to-cart toast */}
      <AnimatePresence>
        {toastText && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.2 }}
            className="fixed bottom-20 lg:bottom-6 left-1/2 -translate-x-1/2 z-50 pointer-events-none px-4 py-2.5 rounded-xl bg-[#2B1810] text-[#FDF8F0] text-sm font-medium shadow-lg whitespace-nowrap"
          >
            {toastText}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
