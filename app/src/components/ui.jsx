import { createContext, useCallback, useContext, useEffect, useId, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Star, X } from 'lucide-react';

export const cx = (...c) => c.filter(Boolean).join(' ');

export function useDocumentTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} | TutorConnect` : 'TutorConnect';
  }, [title]);
}

// Shared motion tokens, mirrored from the CSS custom properties.
export const EASE_OUT = [0.23, 1, 0.32, 1];
export const EASE_DRAWER = [0.32, 0.72, 0, 1];

/* ---------- Photos ---------- */

export function TutorPhoto({ tutor, className, transitionName = false, eager = false, alt = '' }) {
  const [failed, setFailed] = useState(false);
  const style = transitionName ? { viewTransitionName: `photo-${tutor.id}` } : undefined;
  if (failed) {
    return (
      <div aria-hidden={!alt} className={cx('grid place-items-center bg-brand-soft font-semibold text-brand', className)} style={style}>
        {tutor.initials}
      </div>
    );
  }
  return (
    <img
      src={tutor.photo}
      alt={alt}
      width={600}
      height={600}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      onError={() => setFailed(true)}
      className={cx('bg-line object-cover object-[50%_28%]', className)}
      style={style}
    />
  );
}

export function Initials({ initials, className }) {
  return (
    <span aria-hidden className={cx('grid shrink-0 place-items-center rounded-full bg-brand-soft font-semibold text-brand', className)}>
      {initials}
    </span>
  );
}

export function Rating({ rating, reviews, className }) {
  return (
    <span className={cx('inline-flex items-center gap-1 text-sm', className)}>
      <Star aria-hidden className="size-4 fill-gold text-gold" />
      <span className="font-semibold">{rating.toFixed(1)}</span>
      <span className="text-ink-3">({reviews}<span className="sr-only"> reviews</span>)</span>
    </span>
  );
}

export function LiveBadge({ children = 'Available now', className }) {
  return (
    <span className={cx('badge-live', className)}>
      <span className="live-dot" aria-hidden />
      {children}
    </span>
  );
}

/* ---------- Animated check (booking and request confirmations) ---------- */

export function SuccessCheck({ className }) {
  return (
    <motion.svg
      viewBox="0 0 52 52"
      className={cx('size-14', className)}
      initial={{ scale: 0.9, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: 'spring', duration: 0.45, bounce: 0.25 }}
      aria-hidden
    >
      <circle cx="26" cy="26" r="25" className="fill-live-soft" />
      <motion.path
        d="M15 27 l7 7 l15 -16"
        fill="none"
        stroke="var(--color-live)"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.35, delay: 0.12, ease: EASE_OUT }}
      />
    </motion.svg>
  );
}

/* ---------- Overlays: focus trap, Esc to close, scroll lock ---------- */

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

function useOverlayBehavior(open, onClose, panelRef) {
  // Keep the latest onClose in a ref so re-renders don't re-run the effect
  // (which would steal focus back to the first field).
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  useEffect(() => {
    if (!open) return;
    const previouslyFocused = document.activeElement;
    const panel = panelRef.current;
    const first = panel?.querySelector('[data-autofocus]') ?? panel?.querySelector(FOCUSABLE);
    (first ?? panel)?.focus({ preventScroll: true });
    const scrollbar = window.innerWidth - document.documentElement.clientWidth;
    document.body.style.overflow = 'hidden';
    document.body.style.paddingRight = `${scrollbar}px`;

    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        closeRef.current();
      }
      if (e.key !== 'Tab' || !panel) return;
      const items = [...panel.querySelectorAll(FOCUSABLE)].filter((el) => el.offsetParent !== null);
      if (!items.length) return;
      const [head, tail] = [items[0], items[items.length - 1]];
      if (e.shiftKey && document.activeElement === head) {
        e.preventDefault();
        tail.focus();
      } else if (!e.shiftKey && document.activeElement === tail) {
        e.preventDefault();
        head.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
      document.body.style.paddingRight = '';
      previouslyFocused?.focus?.({ preventScroll: true });
    };
  }, [open, panelRef]);
}

function Backdrop({ onClose }) {
  return (
    <motion.div
      className="fixed inset-0 z-50 bg-ink/35"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2, ease: EASE_OUT }}
      onClick={onClose}
      aria-hidden
    />
  );
}

/** Centered modal. Modals aren't anchored to a trigger, so they scale from center. */
export function Dialog({ open, onClose, title, description, children, className }) {
  return (
    <AnimatePresence>{open && <DialogPanel {...{ onClose, title, description, className }}>{children}</DialogPanel>}</AnimatePresence>
  );
}

function DialogPanel({ onClose, title, description, children, className }) {
  const ref = useRef(null);
  const titleId = useId();
  const descId = useId();
  useOverlayBehavior(true, onClose, ref);
  return (
    <>
      <Backdrop onClose={onClose} />
      <div className="pointer-events-none fixed inset-0 z-50 grid place-items-center overflow-y-auto p-4">
        <motion.div
          ref={ref}
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          aria-describedby={description ? descId : undefined}
          tabIndex={-1}
          className={cx('card pointer-events-auto relative w-full max-w-lg p-6 shadow-float outline-none sm:p-7', className)}
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.97, transition: { duration: 0.15, ease: EASE_OUT } }}
          transition={{ duration: 0.22, ease: EASE_OUT }}
        >
          <button type="button" onClick={onClose} className="btn btn-ghost btn-sm absolute top-4 right-4 !px-2" aria-label="Close">
            <X className="size-5" aria-hidden />
          </button>
          <h2 id={titleId} className="pr-10 text-xl font-semibold">{title}</h2>
          {description && <p id={descId} className="mt-1 text-ink-2">{description}</p>}
          <div className="mt-5">{children}</div>
        </motion.div>
      </div>
    </>
  );
}

/** Side sheet that slides in from the right edge (full width on phones). */
export function Sheet({ open, onClose, title, description, children }) {
  return <AnimatePresence>{open && <SheetPanel {...{ onClose, title, description }}>{children}</SheetPanel>}</AnimatePresence>;
}

function SheetPanel({ onClose, title, description, children }) {
  const ref = useRef(null);
  const titleId = useId();
  useOverlayBehavior(true, onClose, ref);
  return (
    <>
      <Backdrop onClose={onClose} />
      <motion.aside
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className="fixed inset-y-0 right-0 z-50 flex w-full max-w-[440px] flex-col bg-surface shadow-float outline-none"
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        exit={{ x: '100%', transition: { duration: 0.25, ease: EASE_DRAWER } }}
        transition={{ duration: 0.4, ease: EASE_DRAWER }}
      >
        <header className="flex items-start justify-between gap-4 border-b border-line px-6 py-5">
          <div>
            <h2 id={titleId} className="text-xl font-semibold">{title}</h2>
            {description && <p className="mt-1 text-sm text-ink-2">{description}</p>}
          </div>
          <button type="button" onClick={onClose} className="btn btn-ghost btn-sm -mr-2 !px-2" aria-label="Close">
            <X className="size-5" aria-hidden />
          </button>
        </header>
        <div className="flex-1 overflow-y-auto px-6 py-5">{children}</div>
      </motion.aside>
    </>
  );
}

/* ---------- Toasts ---------- */

const ToastContext = createContext(() => {});

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const toast = useCallback((message, { tone = 'success' } = {}) => {
    const id = crypto.randomUUID();
    setToasts((t) => [...t.slice(-2), { id, message, tone }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3800);
  }, []);
  return (
    <ToastContext.Provider value={toast}>
      {children}
      <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-6 z-[60] flex flex-col items-center gap-2 px-4">
        <AnimatePresence initial={false}>
          {toasts.map((t) => (
            <motion.div
              key={t.id}
              layout
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 24, transition: { duration: 0.2, ease: EASE_OUT } }}
              transition={{ duration: 0.3, ease: EASE_OUT }}
              role={t.tone === 'error' ? 'alert' : 'status'}
              className={cx(
                'pointer-events-auto flex max-w-md items-center gap-2.5 rounded-ctl px-4 py-3 text-sm font-medium shadow-float',
                t.tone === 'error' ? 'bg-danger text-white' : 'bg-ink text-white',
              )}
            >
              {t.tone !== 'error' && <span className="size-2 rounded-full bg-[#5fd39a]" aria-hidden />}
              {t.message}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);

/* ---------- Form error that fades in with one small shake ---------- */

export function FormMessage({ message, tone = 'error' }) {
  return (
    <AnimatePresence mode="wait" initial={false}>
      {message && (
        <motion.p
          key={message}
          role={tone === 'error' ? 'alert' : 'status'}
          className={cx(
            'rounded-ctl px-3.5 py-2.5 text-sm font-medium',
            tone === 'error' ? 'bg-danger-soft text-danger' : 'bg-live-soft text-live',
          )}
          initial={{ opacity: 0, x: 0 }}
          animate={tone === 'error' ? { opacity: 1, x: [0, -6, 6, -3, 3, 0] } : { opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.12 } }}
          transition={{ opacity: { duration: 0.18 }, x: { duration: 0.32, ease: 'easeOut' } }}
        >
          {message}
        </motion.p>
      )}
    </AnimatePresence>
  );
}

export function EmptyState({ icon: Icon, title, children, action }) {
  return (
    <div className="flex flex-col items-center px-6 py-14 text-center">
      {Icon && (
        <span className="mb-4 grid size-12 place-items-center rounded-full bg-brand-soft text-brand">
          <Icon className="size-6" aria-hidden />
        </span>
      )}
      <h3 className="text-lg font-semibold">{title}</h3>
      {children && <p className="mt-1 max-w-sm text-ink-2">{children}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
