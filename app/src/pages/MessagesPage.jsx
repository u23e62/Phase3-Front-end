import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowLeft, MessagesSquare, Send } from 'lucide-react';
import { getTutor } from '../lib/data';
import { useApp } from '../lib/store';
import { Link, useRouter } from '../lib/router';
import { EASE_OUT, EmptyState, TutorPhoto, cx, useDocumentTitle, useToast } from '../components/ui';

const MAX = 2000;

export default function MessagesPage({ id }) {
  useDocumentTitle('Messages');
  const { conversations, markRead } = useApp();
  const active = conversations.find((c) => c.id === id);

  useEffect(() => {
    if (active?.unread) markRead(active.id);
  }, [active, markRead]);

  return (
    <div className="mx-auto max-w-6xl px-5 pt-8 sm:px-8 sm:pt-10">
      <h1 className={cx('mb-5 text-[1.75rem] font-bold', id && 'hidden md:block')}>Messages</h1>
      <div className="grid h-[calc(100dvh-13rem)] min-h-[480px] overflow-hidden rounded-card border border-line bg-surface md:grid-cols-[320px_minmax(0,1fr)]">
        <nav aria-label="Conversations" className={cx('flex-col overflow-y-auto border-r border-line', id ? 'hidden md:flex' : 'flex')}>
          <p className="px-5 pt-4 pb-2 text-sm text-ink-3">Demo inbox. Messages reset when you refresh or log out.</p>
          <ul>
            {conversations.map((c) => {
              const tutor = getTutor(c.id);
              const last = c.messages[c.messages.length - 1];
              return (
                <li key={c.id}>
                  <Link
                    to={`/messages/${c.id}`}
                    aria-current={c.id === id ? 'page' : undefined}
                    className={cx('flex gap-3 px-5 py-3.5 transition-colors duration-100', c.id === id ? 'bg-brand-soft' : 'hover:bg-paper')}
                  >
                    <TutorPhoto tutor={tutor} className="size-11 shrink-0 rounded-full" />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-baseline justify-between gap-2">
                        <p className={cx('truncate', c.unread ? 'font-bold' : 'font-semibold')}>{tutor.name}</p>
                        {last && <span className="shrink-0 text-xs text-ink-3">{last.time}</span>}
                      </div>
                      <p className="truncate text-xs text-ink-3">{c.course}</p>
                      <p className={cx('mt-0.5 truncate text-sm', c.unread ? 'font-medium text-ink' : 'text-ink-2')}>
                        {last ? `${last.from === 'me' ? 'You: ' : ''}${last.text}` : 'No messages yet.'}
                      </p>
                    </div>
                    {c.unread && <span className="mt-2 size-2 shrink-0 rounded-full bg-brand" aria-label="Unread" />}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <section className={cx('min-h-0 flex-col', id ? 'flex' : 'hidden md:flex')}>
          {active ? (
            <Thread conversation={active} />
          ) : id ? (
            <EmptyState icon={MessagesSquare} title="This conversation is no longer in your inbox" action={<Link to="/messages" className="btn btn-secondary">Return to inbox</Link>} />
          ) : (
            <div className="grid flex-1 place-items-center">
              <EmptyState icon={MessagesSquare} title="Your conversations, together">
                Choose someone from your inbox to read and reply.
              </EmptyState>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

function Thread({ conversation }) {
  const { sendMessage, typing } = useApp();
  const { navigate } = useRouter();
  const toast = useToast();
  const tutor = getTutor(conversation.id);
  const [draft, setDraft] = useState('');
  const [error, setError] = useState('');
  const scroller = useRef(null);
  const first = tutor.name.split(' ')[0];
  const seen = useRef(conversation.messages.length);

  useEffect(() => {
    seen.current = conversation.messages.length;
    setDraft('');
    setError('');
  }, [conversation.id]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const el = scroller.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: seen.current === conversation.messages.length ? 'auto' : 'smooth' });
  }, [conversation.messages.length, typing]);

  const send = (e) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text) return setError('Write a message before sending.');
    if (text.length > MAX) return setError(`Messages can be up to ${MAX.toLocaleString()} characters.`);
    sendMessage(conversation.id, text);
    setDraft('');
    setError('');
    toast('Message sent.');
  };

  return (
    <>
      <header className="flex items-center gap-3 border-b border-line px-4 py-3 sm:px-5">
        <button type="button" onClick={() => navigate('/messages')} className="btn btn-ghost btn-sm -ml-2 !px-2 md:hidden" aria-label="Back to inbox">
          <ArrowLeft className="size-5" aria-hidden />
        </button>
        <TutorPhoto tutor={tutor} className="size-10 rounded-full" />
        <div className="min-w-0 flex-1">
          <h2 className="truncate font-semibold">{tutor.name}</h2>
          <p className="truncate text-sm text-ink-3">{conversation.course}</p>
        </div>
        <Link to={`/tutor/${tutor.id}`} className="btn btn-secondary btn-sm">View profile</Link>
      </header>

      <div ref={scroller} className="flex-1 overflow-y-auto px-4 py-5 sm:px-6" aria-live="polite">
        {conversation.messages.length === 0 && (
          <p className="py-10 text-center text-ink-3">Start with a hello. Your conversation with {first} begins here.</p>
        )}
        <ul className="flex flex-col gap-2.5">
          <AnimatePresence initial={false}>
            {conversation.messages.map((m, i) => (
              <motion.li
                key={i}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25, ease: EASE_OUT }}
                className={cx('flex flex-col', m.from === 'me' ? 'items-end' : 'items-start')}
              >
                <p
                  className={cx(
                    'max-w-[75%] rounded-[18px] px-4 py-2.5 whitespace-pre-wrap break-words',
                    m.from === 'me' ? 'rounded-br-[6px] bg-brand text-white' : 'rounded-bl-[6px] bg-paper text-ink',
                  )}
                >
                  <span className="sr-only">{m.from === 'me' ? 'You' : first}: </span>
                  {m.text}
                </p>
                <span className="mt-1 px-1 text-xs text-ink-3">{m.time}</span>
              </motion.li>
            ))}
            {typing === conversation.id && (
              <motion.li
                key="typing"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, transition: { duration: 0.1 } }}
                transition={{ duration: 0.2, ease: EASE_OUT }}
                className="flex items-center gap-2 text-sm text-ink-3"
              >
                <span className="flex gap-1 rounded-[18px] rounded-bl-[6px] bg-paper px-4 py-3" aria-hidden>
                  {[0, 1, 2].map((d) => (
                    <motion.span
                      key={d}
                      className="size-1.5 rounded-full bg-ink-3"
                      animate={{ opacity: [0.3, 1, 0.3] }}
                      transition={{ duration: 1, repeat: Infinity, delay: d * 0.15, ease: 'linear' }}
                    />
                  ))}
                </span>
                {first} is typing…
              </motion.li>
            )}
          </AnimatePresence>
        </ul>
      </div>

      <form onSubmit={send} className="border-t border-line p-3 sm:p-4">
        <div className="flex items-end gap-2">
          <label htmlFor="composer" className="sr-only">Message {first}</label>
          <textarea
            id="composer"
            rows={1}
            value={draft}
            onChange={(e) => {
              setDraft(e.target.value);
              if (error) setError('');
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) send(e);
            }}
            placeholder={`Write a message to ${first}…`}
            className="input max-h-40 min-h-11 flex-1 !py-2.5"
            aria-invalid={!!error || undefined}
            aria-describedby="composer-help"
          />
          <button type="submit" className="btn btn-primary !px-4" aria-label="Send message">
            <Send className="size-4" aria-hidden />
            <span className="hidden sm:inline">Send</span>
          </button>
        </div>
        <p id="composer-help" className={cx('mt-1.5 px-1 text-xs', error || draft.length > MAX ? 'text-danger' : 'text-ink-3')}>
          {error || (draft.length > MAX * 0.8 ? `${draft.length.toLocaleString()} / ${MAX.toLocaleString()} characters` : 'Enter to send, Shift + Enter for a new line')}
        </p>
      </form>
    </>
  );
}
