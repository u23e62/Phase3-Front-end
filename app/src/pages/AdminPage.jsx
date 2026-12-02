import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, FileText, Inbox, ShieldCheck, X } from 'lucide-react';
import { useApp } from '../lib/store';
import { EASE_OUT, EmptyState, Initials, cx, useDocumentTitle, useToast } from '../components/ui';

const STATUS = {
  pending: { label: 'Pending', className: 'bg-[#fdf3dc] text-[#8a5a00]' },
  approved: { label: 'Approved', className: 'bg-live-soft text-live' },
  rejected: { label: 'Rejected', className: 'bg-danger-soft text-danger' },
};

export default function AdminPage() {
  useDocumentTitle('Review applications');
  const { applications, decideApplication } = useApp();
  const toast = useToast();
  const [selectedId, setSelectedId] = useState(applications[0]?.id);
  const selected = applications.find((a) => a.id === selectedId);
  const pending = applications.filter((a) => a.status === 'pending').length;

  const decide = (status) => {
    decideApplication(selected.id, status);
    toast(status === 'approved' ? `${selected.name} can now tutor ${selected.code}` : `Application from ${selected.name} rejected`);
    const next = applications.find((a) => a.status === 'pending' && a.id !== selected.id);
    if (next) setSelectedId(next.id);
  };

  return (
    <div className="mx-auto max-w-6xl px-5 pt-10 sm:px-8 sm:pt-14">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[1.75rem] font-bold">Tutor applications</h1>
          <p className="text-ink-2">{pending ? `${pending} waiting for review.` : 'You are all caught up.'} Check the transcript, then approve or reject.</p>
        </div>
        <p className="flex items-center gap-1.5 rounded-full bg-brand-soft px-3 py-1.5 text-sm font-medium text-brand">
          <ShieldCheck className="size-4" aria-hidden /> Admin view (prototype)
        </p>
      </div>

      {applications.length === 0 ? (
        <EmptyState icon={Inbox} title="No applications">New tutor applications will appear here.</EmptyState>
      ) : (
        <div className="mt-8 grid gap-6 md:grid-cols-[320px_minmax(0,1fr)]">
          <ul className="flex flex-col gap-2" aria-label="Applications">
            {applications.map((a) => (
              <li key={a.id}>
                <button
                  type="button"
                  onClick={() => setSelectedId(a.id)}
                  aria-current={a.id === selectedId || undefined}
                  className={cx(
                    'flex w-full items-center gap-3 rounded-card border p-3.5 text-left transition-[background-color,border-color] duration-150',
                    a.id === selectedId ? 'border-brand bg-brand-soft' : 'border-line bg-surface hover:border-line-strong',
                  )}
                >
                  <Initials initials={a.initials} className="size-10 text-sm" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-semibold">{a.name}</span>
                    <span className="block truncate text-sm text-ink-2">{a.code}, {a.submitted}</span>
                  </span>
                  <span className={cx('rounded-full px-2 py-0.5 text-xs font-semibold', STATUS[a.status].className)}>{STATUS[a.status].label}</span>
                </button>
              </li>
            ))}
          </ul>

          <AnimatePresence mode="wait" initial={false}>
            {selected && (
              <motion.section
                key={selected.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, transition: { duration: 0.1 } }}
                transition={{ duration: 0.22, ease: EASE_OUT }}
                className="card p-6"
                aria-labelledby="applicant"
              >
                <div className="flex flex-wrap items-center gap-4">
                  <Initials initials={selected.initials} className="size-14 text-lg" />
                  <div className="flex-1">
                    <h2 id="applicant" className="text-xl font-semibold">{selected.name}</h2>
                    <p className="text-ink-2">{selected.email}</p>
                  </div>
                  <span className={cx('rounded-full px-2.5 py-1 text-xs font-semibold', STATUS[selected.status].className)}>{STATUS[selected.status].label}</span>
                </div>

                <dl className="mt-6 grid gap-4 sm:grid-cols-3">
                  {[
                    ['Wants to tutor', `${selected.code}, ${selected.title}`],
                    ['Section taken', selected.section],
                    ['Grade', selected.grade],
                  ].map(([k, v]) => (
                    <div key={k}>
                      <dt className="text-sm text-ink-3">{k}</dt>
                      <dd className="mt-0.5 font-medium">{v}</dd>
                    </div>
                  ))}
                </dl>

                <div className="mt-6 rounded-ctl border border-line bg-paper p-4">
                  <div className="flex items-center gap-3">
                    <span className="grid size-10 place-items-center rounded-ctl bg-surface text-danger"><FileText className="size-5" aria-hidden /></span>
                    <div className="flex-1">
                      <p className="font-medium">{selected.file}</p>
                      <p className="text-sm text-ink-3">Transcript, visible to administrators only</p>
                    </div>
                  </div>
                  <div className="mt-4 space-y-2 rounded-[8px] bg-surface p-4" aria-hidden>
                    <div className="h-2.5 w-1/3 rounded bg-line" />
                    {[0.9, 0.75, 0.82, 0.6].map((w, i) => (
                      <div key={i} className="flex justify-between gap-6">
                        <div className="h-2 rounded bg-line" style={{ width: `${w * 70}%` }} />
                        <div className="h-2 w-6 rounded bg-line" />
                      </div>
                    ))}
                  </div>
                </div>

                {selected.status === 'pending' ? (
                  <div className="mt-6 flex flex-wrap justify-end gap-2">
                    <button type="button" className="btn btn-danger" onClick={() => decide('rejected')}>
                      <X className="size-4" aria-hidden /> Reject
                    </button>
                    <button type="button" className="btn btn-primary" onClick={() => decide('approved')}>
                      <Check className="size-4" aria-hidden /> Approve
                    </button>
                  </div>
                ) : (
                  <p className="mt-6 text-right text-sm text-ink-2">
                    {selected.status === 'approved' ? 'Approved. This class now appears on their tutor profile.' : 'Rejected. The applicant was notified by email.'}
                  </p>
                )}
              </motion.section>
            )}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
