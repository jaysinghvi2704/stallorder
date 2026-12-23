import { CheckCircle2, Clock, Sparkles, UtensilsCrossed, XCircle } from 'lucide-react';
import { motion } from 'framer-motion';
import type { OrderLifecycleStatus, OrderRecord } from '../shared/types.ts';

interface OrderConfirmationViewProps {
  order: OrderRecord;
  onOrderMore: () => void;
}

const LIFECYCLE_STEPS: OrderLifecycleStatus[] = [
  'Pending',
  'Accepted',
  'Preparing',
  'Ready',
  'Completed',
];

function formatPaymentMethod(method: OrderRecord['paymentMethod']): string {
  if (method === 'cash') return 'Cash at Counter';
  if (method === 'upi') return 'UPI at Counter';
  return 'Pay at Counter';
}

export function OrderConfirmationView({ order, onOrderMore }: OrderConfirmationViewProps) {
  const isCancelled = order.orderStatus === 'Cancelled';
  const currentStepIndex = Math.max(
    0,
    LIFECYCLE_STEPS.indexOf(order.orderStatus),
  );

  return (
    <div className="min-h-screen bg-[#FDF8F0] text-[#2B1810] flex flex-col">
      <header className="bg-[#FDF8F0]/95 border-b border-[#E9DFD1]">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <span className="font-display font-bold text-lg tracking-tight text-[#2B1810]">
            THE FOOD CORNER
          </span>
          <span className="text-xs font-semibold uppercase tracking-[0.12em] text-[#6B5347]">
            Pushp Baal Mela 6.0
          </span>
        </div>
      </header>

      <main className="flex-1 max-w-3xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-12">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
          className="bg-white border border-[#E9DFD1] rounded-3xl p-6 sm:p-8 shadow-[0_12px_36px_rgba(43,24,16,0.06)]"
        >
          <div className="text-center">
            <div
              className={`w-16 h-16 rounded-2xl mx-auto flex items-center justify-center ${
                isCancelled
                  ? 'bg-red-50 text-red-600'
                  : 'bg-emerald-50 text-emerald-700'
              }`}
            >
              {isCancelled ? (
                <XCircle className="w-8 h-8" />
              ) : (
                <CheckCircle2 className="w-8 h-8" />
              )}
            </div>

            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#C85F1E] mt-5">
              {isCancelled ? 'Order Cancelled' : 'Order Received'}
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#2B1810] mt-1.5">
              {isCancelled ? 'Order Cancelled' : 'Thank You for Ordering!'}
            </h1>
            <p className="text-sm sm:text-base text-[#6B5347] mt-2">
              Please show this order number at <strong className="text-[#2B1810]">THE FOOD CORNER</strong> counter.
            </p>

            <div className="mt-6 inline-block rounded-2xl bg-[#FDF8F0] border border-[#E9DFD1] px-8 py-4">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#6B5347]">
                Order Number
              </p>
              <p className="font-mono tabular-nums text-4xl sm:text-5xl font-bold tracking-tight text-[#2B1810] mt-1">
                {order.orderNumber}
              </p>
            </div>
          </div>

          {/* Order lifecycle status tracker */}
          <section className="mt-8 pt-6 border-t border-[#E9DFD1]" aria-label="Order status">
            <div className="flex items-center justify-between gap-2 mb-4">
              <h2 className="font-display text-base font-bold text-[#2B1810] flex items-center gap-2">
                {isCancelled ? (
                  <XCircle className="w-4 h-4 text-red-600" />
                ) : order.orderStatus === 'Completed' ? (
                  <Sparkles className="w-4 h-4 text-emerald-600" />
                ) : order.orderStatus === 'Preparing' ? (
                  <UtensilsCrossed className="w-4 h-4 text-[#C85F1E]" />
                ) : (
                  <Clock className="w-4 h-4 text-[#C85F1E]" />
                )}
                <span>Order Status: {order.orderStatus}</span>
              </h2>
              <span
                className={`text-xs font-semibold ${
                  order.paymentStatus === 'paid' ? 'text-emerald-700' : 'text-[#C85F1E]'
                }`}
              >
                Payment: {order.paymentStatus === 'paid' ? 'Paid' : 'Pending'}
              </span>
            </div>

            {isCancelled ? (
              <p className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-800">
                This order has been cancelled. Please visit the stall counter if you need assistance.
              </p>
            ) : (
              <ol className="grid grid-cols-5 gap-1.5 sm:gap-2">
                {LIFECYCLE_STEPS.map((step, index) => {
                  const isActive = index === currentStepIndex;
                  const isDone = index < currentStepIndex;
                  return (
                    <li key={step} className="flex flex-col items-center text-center">
                      <div
                        className={`w-full h-2 rounded-full transition-colors ${
                          isDone
                            ? 'bg-emerald-600'
                            : isActive
                              ? 'bg-[#C85F1E]'
                              : 'bg-[#EDE3D5]'
                        }`}
                      />
                      <span
                        className={`text-[11px] sm:text-xs mt-2 leading-tight ${
                          isActive
                            ? 'font-bold text-[#2B1810]'
                            : isDone
                              ? 'font-semibold text-emerald-700'
                              : 'text-[#8C7567]'
                        }`}
                      >
                        {step}
                      </span>
                    </li>
                  );
                })}
              </ol>
            )}
          </section>

          {/* Customer & payment details */}
          <section className="mt-6 pt-6 border-t border-[#E9DFD1] grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-[#6B5347]">Customer</p>
              <p className="font-semibold text-[#2B1810] mt-0.5">{order.customerName}</p>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-[#6B5347]">Mobile</p>
              <p className="font-mono tabular-nums font-semibold text-[#2B1810] mt-0.5">
                +91 {order.customerMobile}
              </p>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-[#6B5347]">Payment Method</p>
              <p className="font-semibold text-[#2B1810] mt-0.5">
                {formatPaymentMethod(order.paymentMethod)}
              </p>
            </div>
          </section>

          {/* Itemized order summary */}
          <section className="mt-6 pt-6 border-t border-[#E9DFD1]">
            <h2 className="font-display text-base font-bold text-[#2B1810] mb-3">Itemized Summary</h2>
            <ul className="divide-y divide-[#F0E6D8]">
              {order.items.map((item, idx) => (
                <li
                  key={item.id ?? `${item.menuItemId}-${idx}`}
                  className="py-2.5 flex items-center justify-between gap-3 text-sm"
                >
                  <div className="min-w-0">
                    <span className="font-medium text-[#2B1810]">{item.itemName}</span>
                    <span className="font-mono tabular-nums text-[#6B5347] ml-2">
                      × {item.quantity}
                    </span>
                  </div>
                  <span className="font-mono tabular-nums font-semibold text-[#2B1810] shrink-0">
                    ₹{item.lineTotal}
                  </span>
                </li>
              ))}
            </ul>

            <div className="pt-4 mt-2 border-t border-dashed border-[#D8CBB8] flex items-baseline justify-between">
              <span className="font-display text-base font-bold text-[#2B1810]">Total Amount</span>
              <span className="font-mono tabular-nums text-2xl font-bold text-[#C85F1E]">
                ₹{order.totalAmount}
              </span>
            </div>
          </section>

          {/* Separate payment confirmation notice */}
          <div className="mt-6 rounded-xl bg-[#FDF8F0] border border-[#E9DFD1] px-4 py-3 text-xs sm:text-sm text-[#6B5347] leading-relaxed">
            <strong className="text-[#2B1810]">Important:</strong> Placing this order does not confirm payment. Payment of{' '}
            <strong className="font-mono tabular-nums text-[#2B1810]">₹{order.totalAmount}</strong> is confirmed separately at THE FOOD CORNER counter once received.
          </div>

          <div className="mt-7 flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              type="button"
              onClick={onOrderMore}
              className="w-full sm:w-auto min-h-[48px] px-8 rounded-xl bg-[#2B1810] hover:bg-[#3F2418] text-[#FDF8F0] font-display font-bold text-sm transition-colors"
            >
              Order More Items
            </button>
          </div>
        </motion.div>

        <p className="text-center text-xs text-[#6B5347] mt-6">
          Pushp Baal Mela 6.0 · 9–10 January 2027 · Shri Devendra Dham, Udaipur, Rajasthan
        </p>
      </main>
    </div>
  );
}
