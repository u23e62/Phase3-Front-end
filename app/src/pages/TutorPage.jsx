import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowLeft, BookOpen, CalendarDays, Clock, GraduationCap, MapPin, MessageSquare, UserX } from 'lucide-react';
import { REVIEWS, getTutor } from '../lib/data';
import { useApp } from '../lib/store';
import { useRouter } from '../lib/router';
import { EASE_OUT, EmptyState, LiveBadge, Rating, SuccessCheck, TutorPhoto, cx, useDocumentTitle, useToast } from '../components/ui';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];

export default function TutorPage({ id }) {
  const tutor = getTutor(id);
  const { back, navigate } = useRouter();
  useDocumentTitle(tutor?.name ?? 'Tutor not found');

  if (!tutor) {
    return (
      <div className="mx-auto max-w-6xl px-5 pt-16 sm:px-8">
        <EmptyState icon={UserX} title="This tutor isn't listed anymore" action={<button className="btn btn-primary" onClick={() => navigate('/')}>Find another tutor</button>}>
          They may have stopped tutoring this semester.
        </EmptyState>
      </div>
    );
  }

  const first = tutor.name.split(' ')[0];

  return (
    <div className="mx-auto max-w-6xl px-5 sm:px-8">
      <button type="button" onClick={() => back('/')} className="btn btn-ghost btn-sm mt-6 -ml-3">
        <ArrowLeft className="size-4" aria-hidden /> Back to tutors
      </button>

      <div className="mt-4 grid gap-10 lg:grid-cols-[minmax(0,1fr)_380px] lg:gap-12">
        <div>
          <section className="flex flex-col gap-6 sm:flex-row sm:items-end">
            <TutorPhoto tutor={tutor} transitionName eager alt={`Photo of ${tutor.name}`} className="aspect-[5/4] w-full rounded-card sm:w-72" />
            <div className="pb-1">
              {tutor.availableNow && <LiveBadge className="mb-3" />}
              <h1 className="text-[2rem] font-bold sm:text-[2.5rem]">{tutor.name}</h1>
              <p className="mt-1 text-ink-2">{tutor.major}</p>
              <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-ink-2">
                <Rating rating={tutor.rating} reviews={tutor.reviews} />
                <span>{tutor.sessions} sessions taught</span>
                <span className="flex items-center gap-1"><Clock className="size-4 text-ink-3" aria-hidden /> Responds in about {tutor.responds}</span>
              </div>
            </div>
          </section>

          <section className="mt-10" aria-labelledby="about">
            <h2 id="about" className="text-lg font-semibold">About {first}</h2>
            <p className="mt-2 max-w-[65ch] text-[1.0625rem] text-ink-2">{tutor.bio}</p>
          </section>

          <section className="mt-10" aria-labelledby="classes">
            <h2 id="classes" className="text-lg font-semibold">Classes {first} tutors</h2>
            <ul className="mt-3 grid gap-3 sm:grid-cols-2">
              {tutor.classes.map((c) => (
                <li key={c.code} className="card flex gap-3 p-4">
                  <span className="grid size-10 shrink-0 place-items-center rounded-ctl bg-brand-soft text-brand"><BookOpen className="size-5" aria-hidden /></span>
                  <div>
                    <p className="font-semibold">{c.code}, {c.title}</p>
                    <p className="text-sm text-ink-2">Took it with Prof. {c.professor}, earned an {c.grade}</p>
                  </div>
                </li>
              ))}
            </ul>
          </section>

          <section className="mt-10" aria-labelledby="availability">
            <h2 id="availability" className="text-lg font-semibold">Weekly availability</h2>
            <ul className="mt-3 grid grid-cols-5 gap-2">
              {DAYS.map((d) => {
                const slots = tutor.availability.filter((a) => a.startsWith(d)).map((a) => a.slice(4));
                return (
                  <li key={d} className={cx('rounded-ctl border p-2.5 sm:p-3', slots.length ? 'border-line bg-surface' : 'border-dashed border-line')}>
                    <p className={cx('text-sm font-semibold', !slots.length && 'text-ink-3')}>{d}</p>
                    {slots.length ? (
                      slots.map((s) => <p key={s} className="mt-1 text-xs leading-snug text-ink-2 sm:text-[0.8125rem]">{s}</p>)
                    ) : (
                      <p className="mt-1 text-xs text-ink-3">Not available</p>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>

          <section className="mt-10" aria-labelledby="reviews">
            <h2 id="reviews" className="text-lg font-semibold">What students say</h2>
            <ul className="mt-3 grid gap-3 sm:grid-cols-2">
              {REVIEWS.map((r) => (
                <li key={r.author} className="card p-4">
                  <p className="text-ink-2">“{r.text}”</p>
                  <p className="mt-2 text-sm font-semibold">{r.author}</p>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <BookingPanel tutor={tutor} />
        </aside>
      </div>
    </div>
  );
}

const STEPS = ['start', 'time', 'review', 'done'];

function BookingPanel({ tutor }) {
  const { addBooking, user, ensureConversation, redirectAfterLogin } = useApp();
  const { navigate } = useRouter();
  const toast = useToast();
  const [step, setStep] = useState('start');
  const [dir, setDir] = useState(1);
  const [slot, setSlot] = useState(null);
  const [mode, setMode] = useState('In person');
  const heading = useRef(null);
  const first = tutor.name.split(' ')[0];
  const main = tutor.classes[0];

  const go = (next) => {
    setDir(STEPS.indexOf(next) > STEPS.indexOf(step) ? 1 : -1);
    setStep(next);
  };

  // Move focus to the new step's heading so keyboard and screen reader users follow along.
  useEffect(() => {
    if (step !== 'start') heading.current?.focus({ preventScroll: true });
  }, [step]);

  const message = () => {
    if (!user) {
      redirectAfterLogin.current = `/messages/${tutor.id}`;
      toast('Log in to message tutors');
      navigate('/login');
      return;
    }
    ensureConversation(tutor);
    navigate(`/messages/${tutor.id}`);
  };

  const confirm = () => {
    addBooking({ tutorId: tutor.id, tutorName: tutor.name, course: `${main.code}, ${main.title}`, slot, mode });
    go('done');
  };

  const variants = {
    enter: (d) => ({ opacity: 0, x: 20 * d }),
    center: { opacity: 1, x: 0, transition: { duration: 0.24, ease: EASE_OUT } },
    exit: (d) => ({ opacity: 0, x: -20 * d, transition: { duration: 0.12, ease: EASE_OUT } }),
  };

  const stepNumber = { time: 1, review: 2 }[step];

  return (
    <div className="card overflow-hidden p-6">
      {stepNumber && (
        <div className="mb-5 flex items-center gap-2" aria-hidden>
          {[1, 2].map((n) => (
            <span key={n} className={cx('h-1 flex-1 rounded-full transition-colors duration-300', n <= stepNumber ? 'bg-brand' : 'bg-line')} />
          ))}
        </div>
      )}
      <AnimatePresence mode="wait" custom={dir} initial={false}>
        <motion.div key={step} custom={dir} variants={variants} initial="enter" animate="center" exit="exit">
          {step === 'start' && (
            <>
              <h2 className="text-xl font-semibold">Book a session with {first}</h2>
              <p className="mt-1.5 text-ink-2">One hour, free for SFSU students. Meet in the library or online.</p>
              <ul className="mt-5 space-y-2.5 text-sm text-ink-2">
                <li className="flex gap-2.5"><GraduationCap className="size-5 shrink-0 text-ink-3" aria-hidden /> {main.code}, {main.title}</li>
                <li className="flex gap-2.5"><CalendarDays className="size-5 shrink-0 text-ink-3" aria-hidden /> {tutor.availability.length} open times this week</li>
                <li className="flex gap-2.5"><MapPin className="size-5 shrink-0 text-ink-3" aria-hidden /> J. Paul Leonard Library or Zoom</li>
              </ul>
              <button type="button" className="btn btn-primary btn-lg mt-6 w-full" onClick={() => go('time')}>Book session</button>
              <button type="button" className="btn btn-secondary mt-2 w-full" onClick={message}>
                <MessageSquare className="size-4" aria-hidden /> Message {first}
              </button>
            </>
          )}

          {step === 'time' && (
            <>
              <h2 ref={heading} tabIndex={-1} className="text-xl font-semibold outline-none">Choose a time</h2>
              <p className="mt-1 text-sm text-ink-2">Times are shown in Pacific time.</p>
              <fieldset className="mt-4">
                <legend className="sr-only">Available times</legend>
                <div className="space-y-2">
                  {tutor.availability.map((a) => (
                    <label
                      key={a}
                      className={cx(
                        'flex items-center gap-3 rounded-ctl border px-4 py-3 transition-[border-color,background-color] duration-150',
                        slot === a ? 'border-brand bg-brand-soft' : 'border-line-strong hover:border-ink-3',
                      )}
                    >
                      <input type="radio" name="slot" value={a} checked={slot === a} onChange={() => setSlot(a)} className="size-4 accent-[var(--color-brand)]" />
                      <span className="font-medium">{a.slice(0, 3)}</span>{' '}
                      <span className="text-ink-2">{a.slice(4)}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
              <fieldset className="mt-5">
                <legend className="label">Where</legend>
                <div className="grid grid-cols-2 gap-2">
                  {['In person', 'Online'].map((m) => (
                    <label key={m} className={cx('flex items-center justify-center gap-2 rounded-ctl border px-3 py-2.5 text-sm font-medium transition-[border-color,background-color] duration-150', mode === m ? 'border-brand bg-brand-soft text-brand' : 'border-line-strong text-ink-2 hover:border-ink-3')}>
                      <input type="radio" name="mode" value={m} checked={mode === m} onChange={() => setMode(m)} className="sr-only" />
                      {m}
                    </label>
                  ))}
                </div>
              </fieldset>
              <div className="mt-6 flex gap-2">
                <button type="button" className="btn btn-ghost" onClick={() => go('start')}>Cancel</button>
                <button type="button" className="btn btn-primary flex-1" disabled={!slot} onClick={() => go('review')}>Continue</button>
              </div>
            </>
          )}

          {step === 'review' && (
            <>
              <h2 ref={heading} tabIndex={-1} className="text-xl font-semibold outline-none">Confirm your session</h2>
              <dl className="mt-4 divide-y divide-line rounded-ctl border border-line text-sm">
                {[
                  ['Tutor', tutor.name],
                  ['Class', `${main.code}, ${main.title}`],
                  ['When', slot],
                  ['Where', mode === 'Online' ? 'Zoom (link sent after booking)' : 'J. Paul Leonard Library, 2nd floor'],
                ].map(([k, v]) => (
                  <div key={k} className="flex gap-4 px-4 py-3">
                    <dt className="w-14 shrink-0 text-ink-3">{k}</dt>
                    <dd className="font-medium">{v}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-4 text-sm text-ink-2">Are you sure you want to proceed? You can cancel up to 2 hours before the session.</p>
              <div className="mt-5 flex gap-2">
                <button type="button" className="btn btn-ghost" onClick={() => go('time')}>Back</button>
                <button type="button" className="btn btn-primary flex-1" onClick={confirm}>Confirm booking</button>
              </div>
            </>
          )}

          {step === 'done' && (
            <div className="flex flex-col items-center py-2 text-center">
              <SuccessCheck />
              <h2 ref={heading} tabIndex={-1} className="mt-4 text-xl font-semibold outline-none">Session booked</h2>
              <p className="mt-1.5 text-ink-2">
                You're meeting {first} on {slot}. We sent the details to your SFSU email.
              </p>
              <button type="button" className="btn btn-primary mt-6 w-full" onClick={() => navigate('/')}>Back to tutors</button>
              {user && (
                <button type="button" className="btn btn-ghost mt-2 w-full" onClick={() => navigate('/profile?tab=sessions')}>View my sessions</button>
              )}
              <button
                type="button"
                className="btn btn-ghost mt-1 w-full"
                onClick={() => {
                  setSlot(null);
                  go('start');
                }}
              >
                Book another time
              </button>
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
