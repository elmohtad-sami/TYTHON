import { AnimatePresence, motion } from 'framer-motion';
import { Bell, CheckCircle2, CircleAlert, Filter, Search, Ticket, Clock3 } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import api from '../api/axios.js';
import { useAuth } from '../context/AuthContext.jsx';

function badgeStyles(status) {
  switch (status) {
    case 'Open':
      return 'bg-rose-50 text-rose-700 ring-rose-200';
    case 'Closed':
      return 'bg-emerald-50 text-emerald-700 ring-emerald-200';
    case 'In Progress':
      return 'bg-blue-50 text-blue-700 ring-blue-200';
    case 'Resolved':
      return 'bg-violet-50 text-violet-700 ring-violet-200';
    default:
      return 'bg-slate-100 text-slate-700 ring-slate-200';
  }
}

function formatRelativeTime(value) {
  const date = new Date(value || Date.now());
  const deltaMs = Date.now() - date.getTime();
  const minutes = Math.max(1, Math.round(deltaMs / 60000));

  if (minutes < 60) return `${minutes}m ago`;

  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours}h ago`;

  const days = Math.round(hours / 24);
  return `${days}d ago`;
}

export default function Overview() {
  const { user } = useAuth();
  const [query, setQuery] = useState('');
  const [tickets, setTickets] = useState([]);
  const [stats, setStats] = useState({ total: 0, open: 0, inProgress: 0, closed: 0 });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let isMounted = true;

    async function loadOverview() {
      try {
        setIsLoading(true);
        setError('');

        const [ticketsRes, statsRes] = await Promise.all([
          api.get('/tickets'),
          api.get('/tickets/stats/overview'),
        ]);

        if (isMounted) {
          setTickets(Array.isArray(ticketsRes.data) ? ticketsRes.data : []);
          setStats(statsRes.data || { total: 0, open: 0, inProgress: 0, closed: 0 });
        }
      } catch (loadError) {
        if (isMounted) {
          setError(loadError.response?.data?.message || 'Failed to load overview data');
          setTickets([]);
          setStats({ total: 0, open: 0, inProgress: 0, closed: 0 });
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadOverview();

    return () => {
      isMounted = false;
    };
  }, []);

  const filteredTickets = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return tickets.filter((ticket) => {
      if (!normalizedQuery) return true;

      const fields = [ticket.title, ticket.subject, ticket.requester, ticket.requester_name, ticket.id, ticket.ticket_number]
        .filter(Boolean)
        .map((value) => String(value).toLowerCase());

      return fields.some((value) => value.includes(normalizedQuery));
    });
  }, [query, tickets]);

  return (
    <div className="space-y-6">
      <motion.header
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="flex flex-col gap-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-[0_20px_60px_rgba(15,23,42,0.08)] lg:flex-row lg:items-center lg:justify-between"
      >
        <div>
          <p className="text-sm font-medium text-slate-500">Welcome back</p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight text-slate-900">Ticket overview</h1>
          <p className="mt-2 text-sm leading-6 text-slate-500">Monitor support workload, SLA health, and ticket movement from one place.</p>
        </div>

        <div className="flex items-center gap-3">
          <button className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700 shadow-sm transition hover:border-slate-300 hover:bg-slate-50">
            <Bell className="h-4 w-4" />
            Alerts
          </button>
          <div className="flex items-center gap-3 rounded-xl bg-slate-50 px-4 py-3 ring-1 ring-inset ring-slate-200">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-600 text-sm font-semibold text-white">
              {(user?.email || 'U').slice(0, 1).toUpperCase()}
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-900">{user?.email || 'Support User'}</p>
              <p className="text-xs text-slate-500">Admin</p>
            </div>
          </div>
        </div>
      </motion.header>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {[
          { label: 'Total Tickets', value: stats.total, icon: Ticket, tone: 'bg-indigo-50 text-indigo-600', accent: '+12% from last week' },
          { label: 'Open', value: stats.open, icon: CircleAlert, tone: 'bg-amber-50 text-amber-600', accent: '+5% from last week' },
          { label: 'In Progress', value: stats.inProgress, icon: Clock3, tone: 'bg-sky-50 text-sky-600', accent: '+8% from last week' },
          { label: 'Closed', value: stats.closed, icon: CheckCircle2, tone: 'bg-emerald-50 text-emerald-600', accent: '+18% from last week' },
        ].map((stat) => {
          const Icon = stat.icon;

          return (
            <motion.article
              key={stat.label}
              whileHover={{ y: -4 }}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_14px_40px_rgba(15,23,42,0.06)]"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm font-medium text-slate-500">{stat.label}</p>
                  <p className="mt-2 text-3xl font-semibold tracking-tight text-slate-900">{stat.value}</p>
                  <p className="mt-2 text-xs font-medium text-emerald-600">{stat.accent}</p>
                </div>
                <div className={`flex h-11 w-11 items-center justify-center rounded-2xl ${stat.tone}`}>
                  <Icon className="h-5 w-5" />
                </div>
              </div>
            </motion.article>
          );
        })}
      </section>

      <section className="rounded-3xl border border-slate-200 bg-white shadow-[0_20px_60px_rgba(15,23,42,0.08)] overflow-hidden">
        <div className="flex flex-col gap-4 border-b border-slate-200 px-6 py-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">Tickets</h2>
            <p className="text-sm text-slate-500">Recent support requests and current status.</p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search tickets"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-100 sm:w-72"
              />
            </div>
            <button className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700 transition hover:bg-slate-50">
              <Filter className="h-4 w-4" />
              Filter
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="px-6 py-4 font-medium">Ticket</th>
                <th className="px-6 py-4 font-medium">Requester</th>
                <th className="px-6 py-4 font-medium">Priority</th>
                <th className="px-6 py-4 font-medium">Status</th>
                <th className="px-6 py-4 font-medium">Updated</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              <AnimatePresence>
                {isLoading ? (
                  <tr>
                    <td className="px-6 py-8 text-slate-500" colSpan={5}>
                      Loading tickets...
                    </td>
                  </tr>
                ) : error ? (
                  <tr>
                    <td className="px-6 py-8 text-rose-600" colSpan={5}>
                      {error}
                    </td>
                  </tr>
                ) : filteredTickets.length === 0 ? (
                  <tr>
                    <td className="px-6 py-8 text-slate-500" colSpan={5}>
                      No tickets found
                    </td>
                  </tr>
                ) : (
                  filteredTickets.slice(0, 6).map((ticket, index) => (
                    <motion.tr
                      key={ticket.id || ticket.ticket_number || `${ticket.title}-${index}`}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      className="transition hover:bg-slate-50/80"
                    >
                      <td className="px-6 py-4">
                        <div className="font-medium text-slate-900">{ticket.title || ticket.subject || 'Untitled ticket'}</div>
                        <div className="text-xs text-slate-500">{ticket.id || ticket.ticket_number || '—'}</div>
                      </td>
                      <td className="px-6 py-4 text-slate-600">{ticket.requester || ticket.requester_name || 'Unknown requester'}</td>
                      <td className="px-6 py-4 text-slate-600">{ticket.priority || '—'}</td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-inset ${badgeStyles(ticket.status)}`}>
                          {ticket.status || 'Unknown'}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-slate-500">{formatRelativeTime(ticket.updated_at || ticket.updatedAt || ticket.created_at || ticket.createdAt)}</td>
                    </motion.tr>
                  ))
                )}
              </AnimatePresence>
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
