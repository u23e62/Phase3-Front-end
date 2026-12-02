import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { CalendarDays, Search, SearchX, X } from 'lucide-react';
import { SUBJECTS, TUTORS, searchTutors } from '../lib/data';
import { useApp } from '../lib/store';
import { Link } from '../lib/router';
import { EASE_OUT, EmptyState, LiveBadge, Rating, TutorPhoto, cx, useDocumentTitle } from '../components/ui';

// The page-load sequence plays once per visit; coming back from a profile
// shouldn't replay it.
let introPlayed = false;

export default function SearchPage() {
  useDocumentTitle('Find a tutor');
  const { search, setSearch, setHelpOpen } = useApp();
  const [draft, setDraft] = useState(search.q);
  const [loading, setLoading] = useState(!introPlayed);
  const [intro] = useState(!introPlayed);
  const results = useMemo(() => searchTutors(search), [search]);
  const liveTutors = TUTORS.filter((t) => t.availableNow);

  useEffect(() => {
    introPlayed = true;
  }, []);

  // Simulated network latency, so the loading state is part of the prototype.
  useEffect(() => {
    if (!loading) return;
    const t = setTimeout(() => setLoading(false), intro ? 650 : 400);
    return () => clearTimeout(t);
  }, [loading, intro]);

  const submit = (e) => {
    e.preventDefault();
    const q = draft.trim();
    if (q === search.q) return;
    setSearch((s) => ({ ...s, q }));
    setLoading(true);
  };

  const clearAll = () => {
    setDraft('');
    setSearch({ q: '', subject: 'ALL' });
  };

  const counts = useMemo(
    () => Object.fromEntries(SUBJECTS.map((s) => [s.id, searchTutors({ q: search.q, subject: s.id }).length])),
    [search.q],
  );

  const enter = (delay) =>
    intro ? { initial: { opacity: 0, y: 12 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.45, ease: EASE_OUT, delay } } : {};

  return (
    <div className="mx-auto max-w-6xl px-5 sm:px-8">
      <section className="pt-12 pb-8 sm:pt-16">
        <motion.h1 {...enter(0)} className="max-w-2xl text-[2.25rem] font-bold sm:text-[2.875rem]">
          Find a tutor for the class you're stuck on
        </motion.h1>
        <motion.p {...enter(0.06)} className="mt-3 max-w-xl text-lg text-ink-2">
          Every tutor is an SFSU student who earned an A in the class they teach. Sessions are free.
        </motion.p>

        <motion.form {...enter(0.12)} onSubmit={submit} role="search" className="mt-8 flex max-w-2xl gap-2">
          <label htmlFor="search" className="sr-only">Search for a course, tutor, or professor</label>
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-ink-3" aria-hidden />
            <input
              id="search"
              type="search"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Try “CSC 220”, “calculus”, or “Rivera”"
              className="input !h-12 !rounded-[12px] !pl-12 text-base"
              autoComplete="off"
            />
          </div>
          <button type="submit" className="btn btn-primary btn-lg !rounded-[12px]">Search</button>
        </motion.form>

        <motion.div {...enter(0.18)} className="mt-5" role="group" aria-label="Filter by subject">
          <div className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
            {SUBJECTS.map((s) => {
              const active = search.subject === s.id;
              return (
                <button
                  key={s.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSearch((prev) => ({ ...prev, subject: s.id }))}
                  className={cx(
                    'flex shrink-0 items-center gap-2 rounded-full border px-3.5 py-1.5 text-sm font-medium transition-[background-color,border-color,color] duration-150',
                    active ? 'border-ink bg-ink text-white' : 'border-line-strong bg-surface text-ink-2 hover:border-ink-3 hover:text-ink',
                  )}
                >
                  {s.label}
                  <span className={cx('text-xs tabular-nums', active ? 'text-white/70' : 'text-ink-3')}>{counts[s.id]}</span>
                </button>
              );
            })}
          </div>
        </motion.div>
      </section>

      <motion.section
        {...enter(0.24)}
        aria-label="Tutors available right now"
        className="mb-10 flex flex-col gap-4 rounded-card border border-line bg-surface p-4 sm:flex-row sm:items-center sm:p-5"
      >
        <div className="flex -space-x-3">
          {liveTutors.slice(0, 5).map((t) => (
            <TutorPhoto key={t.id} tutor={t} className="size-11 rounded-full border-[3px] border-surface" eager />
          ))}
        </div>
        <div className="flex-1">
          <p className="font-semibold">{liveTutors.length} tutors are free right now</p>
          <p className="text-sm text-ink-2">Stuck on homework tonight? Get matched in a few minutes.</p>
        </div>
        <button type="button" className="btn btn-secondary" onClick={() => setHelpOpen(true)}>Get help now</button>
      </motion.section>

      <section aria-labelledby="results-heading">
        <div className="mb-5 flex flex-wrap items-baseline justify-between gap-3">
          <h2 id="results-heading" className="text-xl font-semibold" aria-live="polite">
            {loading ? 'Finding tutors…' : resultsLabel(results.length, search)}
          </h2>
          {(search.q || search.subject !== 'ALL') && !loading && (
            <button type="button" onClick={clearAll} className="btn btn-ghost btn-sm">
              <X className="size-4" aria-hidden /> Clear filters
            </button>
          )}
        </div>

        {loading ? (
          <SkeletonGrid />
        ) : results.length === 0 ? (
          <EmptyState
            icon={SearchX}
            title={search.q ? `No tutors match “${search.q}”` : 'No tutors in this subject yet'}
            action={<button type="button" className="btn btn-secondary" onClick={clearAll}>Show all tutors</button>}
          >
            Try searching for a course or professor! For example “MATH 226” or “Patel”.
          </EmptyState>
        ) : (
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            <AnimatePresence mode="popLayout" initial={intro}>
              {results.map((t, i) => (
                <motion.li
                  key={t.id}
                  layout
                  initial={{ opacity: 0, y: intro ? 16 : 0, scale: intro ? 1 : 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.97, transition: { duration: 0.15, ease: EASE_OUT } }}
                  transition={{
                    duration: 0.3,
                    ease: EASE_OUT,
                    delay: intro ? Math.min(i, 8) * 0.05 : 0,
                    layout: { duration: 0.3, ease: EASE_OUT },
                  }}
                >
                  <TutorCard tutor={t} />
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
        )}
      </section>
    </div>
  );
}

function resultsLabel(n, { q, subject }) {
  const noun = n === 1 ? 'tutor' : 'tutors';
  const subj = SUBJECTS.find((s) => s.id === subject);
  if (q) return `${n} ${noun} for “${q}”${subject !== 'ALL' ? ` in ${subj.label.toLowerCase()}` : ''}`;
  if (subject !== 'ALL') return `${n} ${subj.label.toLowerCase()} ${noun}`;
  return `${n} tutors`;
}

function TutorCard({ tutor }) {
  const main = tutor.classes[0];
  return (
    <Link
      to={`/tutor/${tutor.id}`}
      className="card lift group flex h-full flex-col overflow-hidden"
      aria-label={`${tutor.name}, ${main.code} ${main.title}. View profile`}
    >
      <div className="relative">
        <TutorPhoto tutor={tutor} transitionName className="aspect-[5/4] w-full" />
        {tutor.availableNow && <LiveBadge className="absolute top-3 left-3 shadow-sm" />}
      </div>
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-lg font-semibold">{tutor.name}</h3>
          <Rating rating={tutor.rating} reviews={tutor.reviews} className="mt-0.5 shrink-0" />
        </div>
        <p className="mt-0.5 text-sm text-ink-3">{tutor.major}</p>
        <p className="mt-3 font-medium">
          {main.code}, {main.title}
          {tutor.classes.length > 1 && <span className="font-normal text-ink-3"> and {tutor.classes.length - 1} more</span>}
        </p>
        <p className="text-sm text-ink-2">Took it with Prof. {main.professor}</p>
        <div className="mt-auto flex items-center justify-between gap-3 pt-5">
          <span className="flex items-center gap-1.5 text-sm text-ink-2">
            <CalendarDays className="size-4 text-ink-3" aria-hidden />
            Next: {tutor.availability[0]}
          </span>
          <span className="text-sm font-semibold text-brand group-hover:underline">View</span>
        </div>
      </div>
    </Link>
  );
}

function SkeletonGrid() {
  return (
    <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3" aria-hidden>
      {Array.from({ length: 6 }, (_, i) => (
        <li key={i} className="card overflow-hidden">
          <div className="skeleton aspect-[5/4] !rounded-none" />
          <div className="space-y-3 p-5">
            <div className="skeleton h-5 w-2/3" />
            <div className="skeleton h-4 w-1/2" />
            <div className="skeleton h-4 w-5/6" />
          </div>
        </li>
      ))}
    </ul>
  );
}
