import { motion } from 'framer-motion';
import { BookOpenText, FileText, Lightbulb, Search } from 'lucide-react';

const articles = [
  {
    title: 'SLA Guidelines',
    summary: 'Understand response windows, escalation expectations, and how priority affects resolution time.',
    category: 'Policy',
  },
  {
    title: 'How to resolve high-priority tickets',
    summary: 'Steps for triage, assigning ownership, validating the root cause, and communicating updates quickly.',
    category: 'Workflow',
  },
  {
    title: 'Closing a ticket correctly',
    summary: 'Make sure the issue is resolved, comments are complete, and the customer has been notified before closure.',
    category: 'Process',
  },
];

export default function KnowledgeBase() {
  return (
    <div className="space-y-6">
      <motion.header
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-3xl border border-slate-200 bg-white p-6 shadow-[0_20px_60px_rgba(15,23,42,0.08)]"
      >
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 text-amber-600 ring-1 ring-inset ring-amber-100">
            <BookOpenText className="h-6 w-6" />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-500">Support Documentation</p>
            <h1 className="mt-1 text-3xl font-semibold tracking-tight text-slate-900">Knowledge Base</h1>
            <p className="mt-2 text-sm leading-6 text-slate-500">Helpful articles and process notes for support agents.</p>
          </div>
        </div>
      </motion.header>

      <section className="rounded-3xl border border-slate-200 bg-white shadow-[0_20px_60px_rgba(15,23,42,0.08)] overflow-hidden">
        <div className="flex items-center gap-3 border-b border-slate-200 px-6 py-5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-50 text-sky-600">
            <Search className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-slate-900">Help Articles</h2>
            <p className="text-sm text-slate-500">Quick reference articles for support tasks.</p>
          </div>
        </div>

        <div className="grid gap-4 p-6 md:grid-cols-2 xl:grid-cols-3">
          {articles.map((article) => (
            <motion.article
              key={article.title}
              whileHover={{ y: -4 }}
              className="rounded-2xl border border-slate-200 bg-slate-50 p-5 shadow-sm transition hover:bg-white"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="mb-3 inline-flex rounded-full bg-white px-3 py-1 text-xs font-semibold text-slate-600 ring-1 ring-inset ring-slate-200">
                    {article.category}
                  </div>
                  <h3 className="text-base font-semibold text-slate-900">{article.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-slate-600">{article.summary}</p>
                </div>
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-slate-400 ring-1 ring-inset ring-slate-200">
                  <FileText className="h-5 w-5" />
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </section>

      <div className="rounded-3xl border border-indigo-100 bg-indigo-50 p-6 text-indigo-950 shadow-[0_20px_60px_rgba(15,23,42,0.04)]">
        <div className="flex items-start gap-3">
          <Lightbulb className="mt-1 h-5 w-5 text-indigo-700" />
          <div>
            <h2 className="text-lg font-semibold">Suggested use</h2>
            <p className="mt-2 text-sm leading-6 text-indigo-900/80">
              Use the articles above as the first stop for agents handling SLA questions, priority issues, or closure checks.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
