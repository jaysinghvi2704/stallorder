import { ArrowLeft, Banknote, QrCode, ShieldCheck, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { QRCodeSVG } from 'qrcode.react';
import type { MenuItem, PublicConfig } from '../shared/types.ts';

export interface CartEntry {
  item: MenuItem;
  quantity: number;
  lineTotal: number;
}

interface CheckoutViewProps {
  cartEntries: CartEntry[];
  cartTotal: number;
  cartCount: number;
  publicConfig: PublicConfig | null;
  customerName: string;
  customerMobile: string;
  paymentMethod: 'cash' | 'upi';
  setCustomerName: (value: string) => void;
  setCustomerMobile: (value: string) => void;
  setPaymentMethod: (method: 'cash' | 'upi') => void;
  formError: string | null;
  submitting: boolean;
  onBack: () => void;
  onSubmit: (event: React.FormEvent) => void;
}

export function CheckoutView({
  cartEntries,
  cartTotal,
  cartCount,
  publicConfig,
  customerName,
  customerMobile,
  paymentMethod,
  setCustomerName,
  setCustomerMobile,
  setPaymentMethod,
  formError,
  submitting,
  onBack,
  onSubmit,
}: CheckoutViewProps) {
  const configuredUpiId = publicConfig?.upiId?.trim() || null;
  const payeeName = publicConfig?.upiPayeeName?.trim() || 'THE FOOD CORNER';
  const upiUri = configuredUpiId
    ? `upi://pay?pa=${encodeURIComponent(configuredUpiId)}&pn=${encodeURIComponent(payeeName)}&am=${cartTotal}&cu=INR&tn=${encodeURIComponent('Pushp Baal Mela 6.0')}`
    : null;

  return (
    <div className="min-h-screen bg-[#FDF8F0] text-[#2B1810]">
      <header className="sticky top-0 z-30 bg-[#FDF8F0]/95 backdrop-blur-md border-b border-[#E9DFD1]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={onBack}
            disabled={submitting}
            className="inline-flex items-center gap-2 min-h-[44px] pr-3 text-sm font-semibold text-[#6B5347] hover:text-[#2B1810] transition-colors disabled:opacity-50"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Menu</span>
          </button>
          <span className="font-display font-bold text-base sm:text-lg tracking-tight text-[#2B1810] whitespace-nowrap">
            THE FOOD CORNER
          </span>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
        >
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#C85F1E]">
            Pushp Baal Mela 6.0 · Checkout
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#2B1810] mt-1.5">
            Complete Your Order
          </h1>
          <p className="text-sm sm:text-base text-[#6B5347] mt-1.5">
            Enter your name and mobile number so we can call your order number at the stall counter.
          </p>
        </motion.div>

        <form onSubmit={onSubmit} className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* Left column: Customer details & payment choice */}
          <div className="lg:col-span-7 space-y-6">
            <section className="bg-white border border-[#E9DFD1] rounded-2xl p-5 sm:p-6 shadow-[0_6px_24px_rgba(43,24,16,0.04)]">
              <h2 className="font-display text-lg font-bold text-[#2B1810]">Your Details</h2>
              <div className="mt-4 space-y-4">
                <div>
                  <label htmlFor="tfc-customer-name" className="block text-sm font-semibold text-[#2B1810] mb-1.5">
                    Full Name
                  </label>
                  <input
                    id="tfc-customer-name"
                    type="text"
                    required
                    minLength={2}
                    maxLength={80}
                    autoComplete="name"
                    placeholder="e.g., Aarav Sharma"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    disabled={submitting}
                    className="w-full h-12 px-4 rounded-xl bg-[#FDF8F0]/60 border border-[#D8CBB8] text-[#2B1810] text-base placeholder:text-[#9A8476] focus:outline-none focus:ring-2 focus:ring-[#C85F1E] focus:border-[#C85F1E] transition-colors disabled:opacity-60"
                  />
                </div>

                <div>
                  <label htmlFor="tfc-customer-mobile" className="block text-sm font-semibold text-[#2B1810] mb-1.5">
                    Mobile Number (10 digits)
                  </label>
                  <div className="flex items-stretch">
                    <span className="inline-flex items-center px-3.5 rounded-l-xl border border-r-0 border-[#D8CBB8] bg-[#F6EDE0] font-mono text-sm font-semibold text-[#6B5347]">
                      +91
                    </span>
                    <input
                      id="tfc-customer-mobile"
                      type="tel"
                      inputMode="numeric"
                      required
                      maxLength={10}
                      autoComplete="tel-national"
                      placeholder="9876543210"
                      value={customerMobile}
                      onChange={(e) =>
                        setCustomerMobile(e.target.value.replace(/\D/g, '').slice(0, 10))
                      }
                      disabled={submitting}
                      className="w-full h-12 px-4 rounded-r-xl bg-[#FDF8F0]/60 border border-[#D8CBB8] text-[#2B1810] font-mono tabular-nums text-base placeholder:font-sans placeholder:text-[#9A8476] focus:outline-none focus:ring-2 focus:ring-[#C85F1E] focus:border-[#C85F1E] transition-colors disabled:opacity-60"
                    />
                  </div>
                  <p className="text-xs text-[#6B5347] mt-1.5">
                    Indian mobile number starting with 6, 7, 8, or 9.
                  </p>
                </div>
              </div>
            </section>

            <section className="bg-white border border-[#E9DFD1] rounded-2xl p-5 sm:p-6 shadow-[0_6px_24px_rgba(43,24,16,0.04)]">
              <h2 className="font-display text-lg font-bold text-[#2B1810]">Payment Method</h2>
              <p className="text-sm text-[#6B5347] mt-1">
                Choose how you plan to pay at THE FOOD CORNER counter.
              </p>

              <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3" role="radiogroup" aria-label="Payment method">
                <button
                  type="button"
                  role="radio"
                  aria-checked={paymentMethod === 'cash'}
                  disabled={submitting}
                  onClick={() => setPaymentMethod('cash')}
                  className={`min-h-[68px] p-4 rounded-xl border-2 text-left flex items-center gap-3.5 transition-all ${
                    paymentMethod === 'cash'
                      ? 'border-[#C85F1E] bg-[#FDF8F0] shadow-[0_4px_14px_rgba(200,95,30,0.12)]'
                      : 'border-[#E9DFD1] bg-white hover:border-[#D4C2AE]'
                  }`}
                >
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                      paymentMethod === 'cash' ? 'bg-[#C85F1E] text-white' : 'bg-[#F6EDE0] text-[#6B5347]'
                    }`}
                  >
                    <Banknote className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="font-semibold text-[#2B1810] text-sm">Cash</p>
                    <p className="text-xs text-[#6B5347]">Pay at the counter</p>
                  </div>
                </button>

                <button
                  type="button"
                  role="radio"
                  aria-checked={paymentMethod === 'upi'}
                  disabled={submitting}
                  onClick={() => setPaymentMethod('upi')}
                  className={`min-h-[68px] p-4 rounded-xl border-2 text-left flex items-center gap-3.5 transition-all ${
                    paymentMethod === 'upi'
                      ? 'border-[#C85F1E] bg-[#FDF8F0] shadow-[0_4px_14px_rgba(200,95,30,0.12)]'
                      : 'border-[#E9DFD1] bg-white hover:border-[#D4C2AE]'
                  }`}
                >
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                      paymentMethod === 'upi' ? 'bg-[#C85F1E] text-white' : 'bg-[#F6EDE0] text-[#6B5347]'
                    }`}
                  >
                    <QrCode className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="font-semibold text-[#2B1810] text-sm">UPI</p>
                    <p className="text-xs text-[#6B5347]">Scan & pay at stall</p>
                  </div>
                </button>
              </div>

              {paymentMethod === 'cash' ? (
                <div className="mt-4 rounded-xl bg-[#FDF8F0] border border-[#E9DFD1] p-4">
                  <p className="text-sm text-[#2B1810]">
                    Please pay{' '}
                    <strong className="font-mono tabular-nums text-[#C85F1E]">₹{cartTotal}</strong>{' '}
                    in cash at <strong>THE FOOD CORNER</strong> counter when collecting your order.
                  </p>
                </div>
              ) : upiUri && configuredUpiId ? (
                <div className="mt-4 rounded-xl bg-[#FDF8F0] border border-[#E9DFD1] p-5 flex flex-col sm:flex-row items-center gap-5">
                  <div className="bg-white p-3 rounded-xl border border-[#E9DFD1] shrink-0">
                    <QRCodeSVG value={upiUri} size={136} />
                  </div>
                  <div className="text-center sm:text-left space-y-1.5 min-w-0">
                    <p className="font-display font-bold text-[#2B1810] text-base">
                      {payeeName}
                    </p>
                    <p className="text-xs text-[#6B5347]">
                      UPI ID:{' '}
                      <span className="font-mono font-semibold text-[#2B1810] break-all">
                        {configuredUpiId}
                      </span>
                    </p>
                    <p className="text-sm text-[#2B1810]">
                      Amount:{' '}
                      <strong className="font-mono tabular-nums text-[#C85F1E]">₹{cartTotal}</strong>
                    </p>
                    <p className="text-xs text-[#6B5347] leading-relaxed">
                      Scan with any UPI app. Show the payment screen at the counter after placing your order.
                    </p>
                  </div>
                </div>
              ) : (
                <div className="mt-4 rounded-xl bg-[#FDF8F0] border border-[#E9DFD1] p-4 space-y-1">
                  <p className="text-sm font-semibold text-[#2B1810]">
                    UPI accepted at the stall counter
                  </p>
                  <p className="text-xs text-[#6B5347] leading-relaxed">
                    After placing your order, please scan the physical UPI QR standee at THE FOOD CORNER counter and pay{' '}
                    <strong className="font-mono tabular-nums text-[#2B1810]">₹{cartTotal}</strong>.
                  </p>
                </div>
              )}

              <div className="mt-4 flex items-start gap-2.5 text-xs text-[#6B5347]">
                <ShieldCheck className="w-4 h-4 text-[#C85F1E] shrink-0 mt-0.5" />
                <p>
                  Order submission is separate from payment confirmation. Your order stays{' '}
                  <strong className="text-[#2B1810]">Pending</strong> until verified by our stall team.
                </p>
              </div>
            </section>
          </div>

          {/* Right column: Itemized order summary */}
          <aside className="lg:col-span-5 lg:sticky lg:top-24 bg-white border border-[#E9DFD1] rounded-2xl p-5 sm:p-6 shadow-[0_6px_24px_rgba(43,24,16,0.04)]">
            <div className="flex items-baseline justify-between gap-2 pb-4 border-b border-[#E9DFD1]">
              <h2 className="font-display text-lg font-bold text-[#2B1810]">Order Summary</h2>
              <span className="font-mono tabular-nums text-xs font-semibold text-[#6B5347]">
                {cartCount} {cartCount === 1 ? 'item' : 'items'}
              </span>
            </div>

            <ul className="divide-y divide-[#F0E6D8]">
              {cartEntries.map(({ item, quantity, lineTotal }) => (
                <li key={item.id} className="py-3.5 flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#2B1810] leading-snug">{item.name}</p>
                    <p className="text-xs font-mono tabular-nums text-[#6B5347] mt-0.5">
                      ₹{item.price} × {quantity}
                    </p>
                  </div>
                  <span className="font-mono tabular-nums text-sm font-semibold text-[#2B1810] shrink-0">
                    ₹{lineTotal}
                  </span>
                </li>
              ))}
            </ul>

            <div className="pt-4 mt-2 border-t border-[#E9DFD1] space-y-2">
              <div className="flex items-center justify-between text-sm text-[#6B5347]">
                <span>Subtotal</span>
                <span className="font-mono tabular-nums font-semibold text-[#2B1810]">₹{cartTotal}</span>
              </div>
              <div className="flex items-center justify-between text-sm text-[#6B5347]">
                <span>Taxes & fees</span>
                <span className="font-mono tabular-nums text-[#2B1810]">₹0</span>
              </div>
              <div className="pt-3 border-t border-dashed border-[#D8CBB8] flex items-baseline justify-between">
                <span className="font-display text-base font-bold text-[#2B1810]">Total Payable</span>
                <span className="font-mono tabular-nums text-2xl font-bold text-[#C85F1E]">
                  ₹{cartTotal}
                </span>
              </div>
            </div>

            {formError && (
              <div
                role="alert"
                className="mt-4 rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-sm text-red-800"
              >
                {formError}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting || cartEntries.length === 0}
              className="mt-5 w-full min-h-[52px] rounded-xl bg-[#C85F1E] hover:bg-[#A84D15] active:scale-[0.99] text-white font-display font-bold text-base shadow-[0_6px_18px_rgba(200,95,30,0.28)] transition-all disabled:opacity-50 inline-flex items-center justify-center gap-2"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>Placing Order...</span>
                </>
              ) : (
                <span>Place Order · ₹{cartTotal}</span>
              )}
            </button>
          </aside>
        </form>
      </main>
    </div>
  );
}
