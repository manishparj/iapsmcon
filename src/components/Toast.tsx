import { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { AlertCircle, AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';

export type ToastVariant = 'error' | 'success' | 'warning' | 'info';

export interface ToastItem {
  id: number;
  variant: ToastVariant;
  title?: string;
  message: string;
}

const VARIANT_STYLES: Record<
  ToastVariant,
  { wrap: string; iconWrap: string; title: string; message: string }
> = {
  error: {
    wrap: 'bg-[#FEF3F0] border-[#D98B75] text-[#7A2711]',
    iconWrap: 'text-[#A84426]',
    title: 'text-[#6A200B]',
    message: 'text-[#7A2711]',
  },
  success: {
    wrap: 'bg-[#EFF8F1] border-[#8EC69E] text-[#1D4E2A]',
    iconWrap: 'text-[#0E6B47]',
    title: 'text-[#153D20]',
    message: 'text-[#1D4E2A]',
  },
  warning: {
    wrap: 'bg-[#FDF6E7] border-[#E0BD73] text-[#66450B]',
    iconWrap: 'text-[#B07C25]',
    title: 'text-[#4D3407]',
    message: 'text-[#66450B]',
  },
  info: {
    wrap: 'bg-[#EEF3FB] border-[#96B2DF] text-[#163161]',
    iconWrap: 'text-[#183D7A]',
    title: 'text-[#10264C]',
    message: 'text-[#163161]',
  },
};

function ToastIcon({ variant, className }: { variant: ToastVariant; className: string }) {
  if (variant === 'success') return <CheckCircle2 className={className} aria-hidden="true" />;
  if (variant === 'warning') return <AlertTriangle className={className} aria-hidden="true" />;
  if (variant === 'info') return <Info className={className} aria-hidden="true" />;
  return <AlertCircle className={className} aria-hidden="true" />;
}

function SingleToast({
  item,
  onDismiss,
}: {
  item: ToastItem;
  onDismiss: (id: number) => void;
}) {
  useEffect(() => {
    const duration = item.variant === 'error' ? 9000 : 6500;
    const timer = window.setTimeout(() => onDismiss(item.id), duration);
    return () => window.clearTimeout(timer);
  }, [item.id, item.variant, onDismiss]);

  const styles = VARIANT_STYLES[item.variant];

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 18, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -12, scale: 0.96 }}
      transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
      role={item.variant === 'error' ? 'alert' : 'status'}
      aria-live={item.variant === 'error' ? 'assertive' : 'polite'}
      className={`pointer-events-auto border rounded-xl shadow-xl px-4 py-3.5 flex items-start gap-3 ${styles.wrap}`}
    >
      <ToastIcon variant={item.variant} className={`w-5 h-5 shrink-0 mt-0.5 ${styles.iconWrap}`} />
      <div className="flex-1 min-w-0 space-y-0.5">
        {item.title && (
          <p className={`text-xs font-semibold uppercase tracking-wider ${styles.title}`}>
            {item.title}
          </p>
        )}
        <p className={`text-xs sm:text-sm leading-relaxed break-words ${styles.message}`}>
          {item.message}
        </p>
      </div>
      <button
        type="button"
        onClick={() => onDismiss(item.id)}
        aria-label="Dismiss notification"
        className="p-0.5 rounded opacity-70 hover:opacity-100 transition-opacity shrink-0"
      >
        <X className="w-4 h-4" aria-hidden="true" />
      </button>
    </motion.div>
  );
}

export function ToastViewport({
  toasts,
  onDismiss,
}: {
  toasts: ToastItem[];
  onDismiss: (id: number) => void;
}) {
  return (
    <div
      aria-label="Notifications"
      className="pointer-events-none fixed bottom-4 left-4 right-4 sm:bottom-auto sm:left-auto sm:top-5 sm:right-5 sm:w-[400px] z-[70] flex flex-col gap-2.5"
    >
      <AnimatePresence initial={false}>
        {toasts.map((item) => (
          <SingleToast key={item.id} item={item} onDismiss={onDismiss} />
        ))}
      </AnimatePresence>
    </div>
  );
}
