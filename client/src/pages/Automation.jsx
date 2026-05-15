import { motion } from 'framer-motion';
import { BadgeCheck, Bot, ShieldCheck } from 'lucide-react';

const rules = [
  {
    title: 'Rule 1',
    description: 'Tickets can only be Closed if they are Resolved.',
    status: 'Mandatory business rule',
  },
  {
    title: 'Rule 2',
    description: 'Comments are disabled once a ticket is Closed.',
    status: 'Mandatory business rule',
  },
];

export default function Automation() {
  return (
    <div className="space-y-6">
      <motion.header
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-3xl border border-slate-200 bg-white p-6 shadow-[0_20px_60px_rgba(15,23,42,0.08)]"
      >
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 ring-1 ring-inset ring-emerald-100">
            <Bot className="h-6 w-6" />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-500">Workflow Automation</p>
            <h1 className="mt-1 text-3xl font-semibold tracking-tight text-slate-900">Rules Engine</h1>
            <p className="mt-2 text-sm leading-6 text-slate-500">Business rules that enforce ticket lifecycle behavior inside HelpDeskPro.</p>
          </div>
        </div>
      </motion.header>

      <section className="grid gap-4 lg:grid-cols-2">
        {rules.map((rule) => (
          <motion.article
            key={rule.title}
            whileHover={{ y: -4 }}
            className="rounded-3xl border border-slate-200 bg-white p-6 shadow-[0_20px_60px_rgba(15,23,42,0.08)]"
          >
            <div className="mb-4 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-100 text-slate-700 ring-1 ring-inset ring-slate-200">
                  <ShieldCheck className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-slate-900">{rule.title}</h2>
                  <p className="text-sm text-slate-500">{rule.status}</p>
                </div>
              </div>
              <span className="inline-flex rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-200">
                Enforced
              </span>
            </div>

            <p className="text-sm leading-6 text-slate-600">{rule.description}</p>
          </motion.article>
        ))}
      </section>

      <div className="rounded-3xl border border-slate-200 bg-slate-50 p-6 shadow-[0_20px_60px_rgba(15,23,42,0.04)]">
        <div className="flex items-start gap-3">
          <BadgeCheck className="mt-1 h-5 w-5 text-slate-700" />
          <div>
            <h2 className="text-lg font-semibold text-slate-900">Rules Engine Summary</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              These rules keep ticket status transitions and comment behavior aligned with the technical test requirements.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
