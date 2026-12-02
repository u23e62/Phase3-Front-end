import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronDown, Clock, LogOut, MessageSquare, ShieldCheck, User } from 'lucide-react';
import { Link, useRouter } from '../lib/router';
import { useApp } from '../lib/store';
import { TUTORS } from '../lib/data';
import { EASE_OUT, Initials, Sheet, SuccessCheck, TutorPhoto, cx, useToast } from './ui';

export function Header() {
  const { user, conversations } = useApp();
  const { path } = useRouter();
  const unread = conversations.filter((c) => c.unread).length;
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-paper/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-6 px-5 sm:px-8">
        <Link to="/" className="flex items-center gap-2.5 rounded-md text-[1.0625rem] font-bold tracking-tight">
          <img src="/favicon.png" alt="" width={28} height={28} className="size-7 rounded-md" />
          TutorConnect
        </Link>
        <nav aria-label="Main" className="hidden items-center gap-1 sm:flex">
          <NavLink to="/" active={path === '/' || path.startsWith('/tutor')}>Find a tutor</NavLink>
          {user && (
            <NavLink to="/messages" active={path.startsWith('/messages')}>
              Messages
              {unread > 0 && (
                <span className="ml-1.5 rounded-full bg-brand px-1.5 text-xs font-semibold text-white">
                  {unread}
                  <span className="sr-only"> unread</span>
                </span>
              )}
            </NavLink>
          )}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          {user ? (
            <AccountMenu unread={unread} />
          ) : (
            <>
              <Link to="/login" className="btn btn-ghost btn-sm">Log in</Link>
              <Link to="/register" className="btn btn-primary btn-sm">Sign up</Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

function NavLink({ to, active, children }) {
  return (
    <Link
      to={to}
      aria-current={active ? 'page' : undefined}
      className={cx(
        'flex items-center rounded-ctl px-3 py-2 text-[0.9375rem] font-medium transition-colors duration-150',
        active ? 'text-ink' : 'text-ink-3 hover:text-ink',
      )}
    >
      {children}
    </Link>
  );
}

function AccountMenu({ unread }) {
  const { user, logout } = useApp();
  const { navigate } = useRouter();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const wrap = useRef(null);
  const button = useRef(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e) => !wrap.current?.contains(e.target) && setOpen(false);
    const onKey = (e) => {
      const items = [...(wrap.current?.querySelectorAll('[role="menuitem"]') ?? [])];
      const i = items.indexOf(document.activeElement);
      if (e.key === 'Escape') {
        setOpen(false);
        button.current?.focus();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        items[(i + 1) % items.length]?.focus();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        items[(i - 1 + items.length) % items.length]?.focus();
      }
    };
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    wrap.current?.querySelector('[role="menuitem"]')?.focus();
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const go = (to) => {
    setOpen(false);
    navigate(to);
  };

  return (
    <div ref={wrap} className="relative">
      <button
        ref={button}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Account menu"
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-2 rounded-full py-1 pr-2 pl-1 transition-colors duration-150 hover:bg-[#ecebf0]"
      >
        <Initials initials={user.initials} className="size-8 text-sm" />
        <span className="hidden max-w-32 truncate text-sm font-medium md:block">{user.name}</span>
        <ChevronDown className={cx('size-4 text-ink-3 transition-transform duration-200', open && 'rotate-180')} aria-hidden />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            role="menu"
            aria-label="Account"
            className="absolute top-full right-0 mt-2 w-64 origin-top-right overflow-hidden rounded-card border border-line bg-surface p-1.5 shadow-float"
            initial={{ opacity: 0, scale: 0.96, y: -4 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, transition: { duration: 0.12 } }}
            transition={{ duration: 0.16, ease: EASE_OUT }}
          >
            <div className="px-3 pt-2 pb-2.5">
              <p className="text-xs text-ink-3">Signed in as</p>
              <p className="truncate text-sm font-semibold">{user.email}</p>
            </div>
            <div className="my-1 h-px bg-line" />
            <MenuItem icon={User} onClick={() => go('/profile')}>Your profile</MenuItem>
            <MenuItem icon={MessageSquare} onClick={() => go('/messages')}>
              Messages
              {unread > 0 && <span className="ml-auto text-xs font-semibold text-brand">{unread} new</span>}
            </MenuItem>
            <MenuItem icon={ShieldCheck} onClick={() => go('/admin')}>Review applications</MenuItem>
            <div className="my-1 h-px bg-line" />
            <MenuItem
              icon={LogOut}
              onClick={() => {
                setOpen(false);
                logout();
                toast('You logged out');
              }}
            >
              Log out
            </MenuItem>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function MenuItem({ icon: Icon, children, onClick }) {
  return (
    <button
      type="button"
      role="menuitem"
      tabIndex={-1}
      onClick={onClick}
      className="flex w-full items-center gap-3 rounded-[8px] px-3 py-2.5 text-left text-sm font-medium text-ink-2 transition-colors duration-100 hover:bg-paper hover:text-ink focus-visible:bg-paper focus-visible:text-ink focus-visible:outline-none"
    >
      <Icon className="size-4 text-ink-3" aria-hidden />
      {children}
    </button>
  );
}

export function Footer() {
  return (
    <footer className="mt-24 border-t border-line">
      <div className="mx-auto flex max-w-6xl flex-col gap-2 px-5 py-8 text-sm text-ink-3 sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <p>TutorConnect, a CSC 642 interactive prototype for SFSU students.</p>
        <p>Sample data. Tutor photos are stock images (see CREDITS.md).</p>
      </div>
    </footer>
  );
}

/* ---------- Help Me Now ---------- */

export function HelpMeNow() {
  const { helpOpen, setHelpOpen } = useApp();
  const { path } = useRouter();
  const [requested, setRequested] = useState(null);
  const sentHeading = useRef(null);
  const toast = useToast();
  const available = TUTORS.filter((t) => t.availableNow);
  const onMessages = path.startsWith('/messages');

  // Move focus to the confirmation heading when a request is sent.
  useEffect(() => {
    if (requested) sentHeading.current?.focus({ preventScroll: true });
  }, [requested]);

  const close = () => {
    setHelpOpen(false);
    // Reset after the sheet has slid away, so the content doesn't jump mid-exit.
    setTimeout(() => setRequested(null), 300);
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setHelpOpen(true)}
        className={cx(
          'btn btn-lg fixed right-5 z-30 bg-ink pr-5 pl-4 text-white shadow-float hover:bg-[#2d2936] sm:right-8',
          onMessages ? 'bottom-24 sm:bottom-8' : 'bottom-5 sm:bottom-8',
        )}
        aria-haspopup="dialog"
      >
        <span className="live-dot text-[#5fd39a]" aria-hidden />
        Help Me Now
      </button>

      <Sheet
        open={helpOpen}
        onClose={close}
        title="Help Me Now"
        description={requested ? undefined : `${available.length} tutors can start a session in the next few minutes.`}
      >
        <AnimatePresence mode="wait" initial={false}>
          {requested ? (
            <motion.div
              key="sent"
              className="flex flex-col items-center pt-8 text-center"
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -16, transition: { duration: 0.12 } }}
              transition={{ duration: 0.22, ease: EASE_OUT }}
            >
              <SuccessCheck />
              <h3 ref={sentHeading} className="mt-5 text-xl font-semibold outline-none" tabIndex={-1}>Request sent to {requested.name}</h3>
              <p className="mt-2 max-w-xs text-ink-2">
                {requested.name.split(' ')[0]} usually responds in about {requested.responds}. You'll get a message with a video
                room link as soon as they accept.
              </p>
              <div className="mt-6 flex w-full flex-col gap-2">
                <button type="button" className="btn btn-primary" onClick={close}>Done</button>
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={() => {
                    setRequested(null);
                    toast('Request canceled');
                  }}
                >
                  Cancel request
                </button>
              </div>
            </motion.div>
          ) : (
            <motion.ul
              key="list"
              className="flex flex-col gap-3"
              initial={{ opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -16, transition: { duration: 0.12 } }}
              transition={{ duration: 0.22, ease: EASE_OUT }}
            >
              {available.map((t) => (
                <li key={t.id} className="card flex items-center gap-4 p-3.5">
                  <TutorPhoto tutor={t} className="size-14 shrink-0 rounded-full" />
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold">{t.name}</p>
                    <p className="truncate text-sm text-ink-2">{t.classes[0].code}, {t.classes[0].title}</p>
                    <p className="mt-0.5 flex items-center gap-1 text-xs text-live">
                      <Clock className="size-3.5" aria-hidden /> Responds in about {t.responds}
                    </p>
                  </div>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => setRequested(t)}
                    aria-label={`Request a session with ${t.name}`}
                  >
                    Request
                  </button>
                </li>
              ))}
              <li className="pt-2 text-center text-xs text-ink-3">Prototype: availability is simulated.</li>
            </motion.ul>
          )}
        </AnimatePresence>
      </Sheet>
    </>
  );
}
