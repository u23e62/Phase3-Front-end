import { useRef, useState } from 'react';
import { motion } from 'motion/react';
import { CalendarDays, FileText, Lock, LogOut, Plus, Upload } from 'lucide-react';
import { CLASS_OPTIONS } from '../lib/data';
import { useApp } from '../lib/store';
import { useRouter } from '../lib/router';
import { Dialog, EASE_OUT, EmptyState, FormMessage, Initials, cx, useDocumentTitle, useToast } from '../components/ui';

const TABS = [
  { id: 'profile', label: 'Profile' },
  { id: 'classes', label: 'Classes' },
  { id: 'availability', label: 'Availability' },
  { id: 'sessions', label: 'Sessions' },
];

export default function ProfilePage() {
  useDocumentTitle('Your profile');
  const { user, logout } = useApp();
  const toast = useToast();
  const [tab, setTab] = useState(() => {
    const t = new URLSearchParams(window.location.search).get('tab');
    return TABS.some((x) => x.id === t) ? t : 'profile';
  });

  const onTabKey = (e) => {
    const i = TABS.findIndex((t) => t.id === tab);
    const next = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : null;
    if (next === null) return;
    const t = TABS[(next + TABS.length) % TABS.length];
    setTab(t.id);
    document.getElementById(`tab-${t.id}`)?.focus();
  };

  return (
    <div className="mx-auto max-w-4xl px-5 pt-10 sm:px-8 sm:pt-14">
      <div className="flex flex-wrap items-center gap-5">
        <Initials initials={user.initials} className="size-16 text-xl" />
        <div className="flex-1">
          <h1 className="text-[1.75rem] font-bold">{user.name}</h1>
          <p className="text-ink-2">Manage your profile, classes, and availability.</p>
        </div>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => {
            logout();
            toast('You logged out');
          }}
        >
          <LogOut className="size-4" aria-hidden /> Log out
        </button>
      </div>

      <div role="tablist" aria-label="Profile sections" className="mt-8 flex gap-1 overflow-x-auto border-b border-line" onKeyDown={onTabKey}>
        {TABS.map((t) => (
          <button
            key={t.id}
            id={`tab-${t.id}`}
            role="tab"
            type="button"
            aria-selected={tab === t.id}
            aria-controls={`panel-${t.id}`}
            tabIndex={tab === t.id ? 0 : -1}
            onClick={() => setTab(t.id)}
            className={cx('relative px-4 py-3 text-[0.9375rem] font-medium transition-colors duration-150', tab === t.id ? 'text-ink' : 'text-ink-3 hover:text-ink')}
          >
            {t.label}
            {tab === t.id && (
              <motion.span layoutId="tab-indicator" className="absolute inset-x-2 -bottom-px h-0.5 rounded-full bg-brand" transition={{ duration: 0.25, ease: EASE_OUT }} />
            )}
          </button>
        ))}
      </div>

      <div id={`panel-${tab}`} role="tabpanel" aria-labelledby={`tab-${tab}`} className="pt-8" tabIndex={0}>
        {tab === 'profile' && <ProfileTab />}
        {tab === 'classes' && <ClassesTab />}
        {tab === 'availability' && <AvailabilityTab />}
        {tab === 'sessions' && <SessionsTab />}
      </div>
    </div>
  );
}

function ProfileTab() {
  const { user, updateProfile } = useApp();
  const toast = useToast();
  const [form, setForm] = useState({ name: user.name, major: user.major, year: user.year, bio: user.bio });
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  return (
    <form
      className="max-w-xl space-y-5"
      onSubmit={(e) => {
        e.preventDefault();
        updateProfile(form);
        toast('Profile saved');
      }}
    >
      <div>
        <label htmlFor="name" className="label">Full name</label>
        <input id="name" className="input" value={form.name} onChange={set('name')} />
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="major" className="label">Major</label>
          <input id="major" className="input" value={form.major} onChange={set('major')} />
        </div>
        <div>
          <label htmlFor="year" className="label">Year</label>
          <select id="year" className="input" value={form.year} onChange={set('year')}>
            {['Freshman', 'Sophomore', 'Junior', 'Senior', 'Graduate student'].map((y) => <option key={y}>{y}</option>)}
          </select>
        </div>
      </div>
      <div>
        <label htmlFor="bio" className="label">About you</label>
        <textarea id="bio" rows={4} className="input" value={form.bio} onChange={set('bio')} maxLength={400} />
        <p className="hint mt-1.5">Students see this on your tutor profile. {400 - form.bio.length} characters left.</p>
      </div>
      <button type="submit" className="btn btn-primary">Save profile</button>
    </form>
  );
}

const STATUS = {
  approved: { label: 'Approved', className: 'bg-live-soft text-live' },
  pending: { label: 'Pending review', className: 'bg-[#fdf3dc] text-[#8a5a00]' },
  rejected: { label: 'Not approved', className: 'bg-danger-soft text-danger' },
};

function ClassesTab() {
  const { myClasses } = useApp();
  const [open, setOpen] = useState(false);
  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold">Classes you tutor</h2>
          <p className="text-ink-2">Add a class you've passed. An administrator checks your transcript before it goes live.</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={() => setOpen(true)}>
          <Plus className="size-4" aria-hidden /> Add a class
        </button>
      </div>
      <ul className="mt-5 divide-y divide-line rounded-card border border-line bg-surface">
        {myClasses.map((c, i) => (
          <motion.li
            key={c.code + i}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, ease: EASE_OUT }}
            className="flex flex-wrap items-center justify-between gap-3 px-5 py-4"
          >
            <div>
              <p className="font-semibold">{c.code}, {c.title}</p>
              <p className="text-sm text-ink-2">Section {c.section}</p>
            </div>
            <span className={cx('rounded-full px-2.5 py-1 text-xs font-semibold', STATUS[c.status].className)}>{STATUS[c.status].label}</span>
          </motion.li>
        ))}
      </ul>
      <AddClassDialog open={open} onClose={() => setOpen(false)} />
    </div>
  );
}

const MAX_MB = 5;

function AddClassDialog({ open, onClose }) {
  const { submitClass } = useApp();
  const toast = useToast();
  const [code, setCode] = useState('');
  const [section, setSection] = useState('');
  const [file, setFile] = useState(null);
  const [error, setError] = useState('');
  const [dragging, setDragging] = useState(false);
  const input = useRef(null);
  const cls = CLASS_OPTIONS.find((c) => c.code === code);

  const reset = () => {
    setCode('');
    setSection('');
    setFile(null);
    setError('');
  };
  const close = () => {
    onClose();
    setTimeout(reset, 200);
  };

  const pick = (f) => {
    if (!f) return;
    if (f.type !== 'application/pdf' && !f.name.toLowerCase().endsWith('.pdf')) return setError('Please choose a PDF file.');
    if (f.size > MAX_MB * 1024 * 1024) return setError(`That file is larger than ${MAX_MB} MB. Export a smaller PDF and try again.`);
    setError('');
    setFile(f);
  };

  const submit = (e) => {
    e.preventDefault();
    if (!code || !section || !file) return setError('Choose a class, a section, and a transcript PDF.');
    submitClass({ code, title: cls.title, section, file: file.name });
    toast(`${code} sent for review`);
    close();
  };

  return (
    <Dialog open={open} onClose={close} title="Add a class" description="Pick the class and section you took, then attach your transcript.">
      <form onSubmit={submit} noValidate className="space-y-4">
        <div>
          <label htmlFor="class" className="label">Class</label>
          <select id="class" className="input" value={code} onChange={(e) => { setCode(e.target.value); setSection(''); }} data-autofocus>
            <option value="">Select a class</option>
            {CLASS_OPTIONS.map((c) => <option key={c.code} value={c.code}>{c.code}, {c.title}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="section" className="label">Section and professor</label>
          <select id="section" className="input" value={section} onChange={(e) => setSection(e.target.value)} disabled={!cls}>
            <option value="">{cls ? 'Select the section you took' : 'Select a class first'}</option>
            {cls?.sections.map((s) => <option key={s} value={s}>Section {s}</option>)}
          </select>
        </div>
        <div>
          <span className="label" id="transcript-label">Transcript (PDF, up to {MAX_MB} MB)</span>
          <button
            type="button"
            aria-labelledby="transcript-label"
            aria-describedby="transcript-note"
            onClick={() => input.current?.click()}
            onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => { e.preventDefault(); setDragging(false); pick(e.dataTransfer.files[0]); }}
            className={cx(
              'flex w-full items-center gap-3 rounded-ctl border border-dashed px-4 py-4 text-left transition-[border-color,background-color] duration-150',
              dragging ? 'border-brand bg-brand-soft' : file ? 'border-line-strong bg-paper' : 'border-line-strong hover:border-ink-3',
            )}
          >
            <span className="grid size-10 shrink-0 place-items-center rounded-ctl bg-brand-soft text-brand">
              {file ? <FileText className="size-5" aria-hidden /> : <Upload className="size-5" aria-hidden />}
            </span>
            <span className="min-w-0">
              <span className="block truncate font-medium">{file ? file.name : 'Choose a PDF or drag it here'}</span>
              <span className="block text-sm text-ink-3">{file ? `${file.size < 1024 ? 'Under 1' : Math.round(file.size / 1024)} KB, click to replace` : 'Unofficial transcripts are fine'}</span>
            </span>
          </button>
          <input ref={input} type="file" accept="application/pdf,.pdf" className="sr-only" tabIndex={-1} onChange={(e) => pick(e.target.files[0])} />
          <p id="transcript-note" className="mt-2 flex items-center gap-1.5 text-sm text-ink-3">
            <Lock className="size-3.5" aria-hidden /> Only administrators can see your transcript.
          </p>
        </div>
        <FormMessage message={error} />
        <div className="flex justify-end gap-2 pt-1">
          <button type="button" className="btn btn-ghost" onClick={close}>Cancel</button>
          <button type="submit" className="btn btn-primary">Submit for review</button>
        </div>
      </form>
    </Dialog>
  );
}

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
const BLOCKS = [
  { id: 'Morning', hint: '9 AM–12 PM' },
  { id: 'Afternoon', hint: '12–5 PM' },
  { id: 'Evening', hint: '5–8 PM' },
];

function AvailabilityTab() {
  const { availability, setAvailability } = useApp();
  const toast = useToast();
  const [draft, setDraft] = useState(availability);
  const count = Object.values(draft).filter(Boolean).length;
  return (
    <div>
      <h2 className="text-lg font-semibold">When can you tutor?</h2>
      <p className="text-ink-2">Select the blocks you're usually free. Students book one-hour sessions inside them.</p>
      <div className="mt-5 overflow-x-auto">
        <table className="w-full min-w-[520px] border-separate border-spacing-1.5">
          <thead>
            <tr>
              <th className="w-28" />
              {DAYS.map((d) => <th key={d} scope="col" className="pb-1 text-sm font-semibold">{d}</th>)}
            </tr>
          </thead>
          <tbody>
            {BLOCKS.map((b) => (
              <tr key={b.id}>
                <th scope="row" className="pr-2 text-left align-middle">
                  <span className="block text-sm font-semibold">{b.id}</span>
                  <span className="block text-xs font-normal text-ink-3">{b.hint}</span>
                </th>
                {DAYS.map((d) => {
                  const key = `${d}-${b.id}`;
                  const on = !!draft[key];
                  return (
                    <td key={key}>
                      <button
                        type="button"
                        aria-pressed={on}
                        aria-label={`${d} ${b.id.toLowerCase()}`}
                        onClick={() => setDraft((a) => ({ ...a, [key]: !a[key] }))}
                        className={cx(
                          'h-12 w-full rounded-ctl border text-sm font-medium transition-[background-color,border-color,color,transform] duration-150 active:scale-[0.97]',
                          on ? 'border-brand bg-brand text-white' : 'border-line-strong bg-surface text-ink-3 hover:border-ink-3',
                        )}
                      >
                        {on ? 'Free' : ''}
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-5 flex items-center gap-4">
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => {
            setAvailability(draft);
            toast('Availability saved');
          }}
        >
          Save availability
        </button>
        <span className="text-sm text-ink-2">{count} blocks selected</span>
      </div>
    </div>
  );
}

function SessionsTab() {
  const { bookings } = useApp();
  const { navigate } = useRouter();
  if (!bookings.length) {
    return (
      <EmptyState icon={CalendarDays} title="No sessions booked yet" action={<button className="btn btn-primary" onClick={() => navigate('/')}>Find a tutor</button>}>
        When you book a tutor, the session shows up here.
      </EmptyState>
    );
  }
  return (
    <div>
      <h2 className="text-lg font-semibold">Upcoming sessions</h2>
      <ul className="mt-4 space-y-3">
        {bookings.map((b) => (
          <li key={b.id} className="card flex flex-wrap items-center justify-between gap-3 p-4">
            <div>
              <p className="font-semibold">{b.course}</p>
              <p className="text-sm text-ink-2">With {b.tutorName}, {b.slot}, {b.mode.toLowerCase()}</p>
            </div>
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => navigate(`/tutor/${b.tutorId}`)}>View tutor</button>
          </li>
        ))}
      </ul>
    </div>
  );
}
