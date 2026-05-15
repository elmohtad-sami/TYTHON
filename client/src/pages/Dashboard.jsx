import { AnimatePresence, motion } from 'framer-motion';
import {
  BarChart3,
  Bell,
  BookOpenText,
  CheckCircle2,
  CircleAlert,
  Clock3,
  Compass,
  Filter,
  LayoutDashboard,
  LogOut,
  Search,
  Ticket,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios.js';
import { useAuth } from '../context/AuthContext.jsx';
import { Users } from 'lucide-react';



const navigation = [
  { label: 'Overview', icon: LayoutDashboard, active: true },
  { label: 'Tickets', icon: Ticket },
  { label: 'Analytics', icon: BarChart3 },
  { label: 'Knowledge Base', icon: BookOpenText },
  { label: 'Automation', icon: Compass },
];

function badgeStyles(status) {
  switch (status) {
    case 'Open':
      return 'bg-rose-50 text-rose-700 ring-rose-200';
    case 'Closed':
      return 'bg-emerald-50 text-emerald-700 ring-emerald-200';
    default:
      return 'bg-slate-100 text-slate-700 ring-slate-200';
  }
}

export default function Dashboard() {
  const [query, setQuery] = useState('');
  const [tickets, setTickets] = useState([]);
  const [stats, setStats] = useState({ total: 0, open: 0, closed: 0, inProgress: 0 });
  const [topAgents, setTopAgents] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const { logout, user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    let isMounted = true;

    async function loadDashboardData() {
      try {
        setIsLoading(true);
        setError('');

        const [ticketsRes, statsRes, agentsRes] = await Promise.all([
          api.get('/tickets'),
          api.get('/tickets/stats/overview'),
          api.get('/tickets/stats/top-agents'),
        ]);

        if (isMounted) {
          setTickets(Array.isArray(ticketsRes.data) ? ticketsRes.data : []);
          setStats(statsRes.data || { total: 0, open: 0, closed: 0, inProgress: 0 });
          setTopAgents(Array.isArray(agentsRes.data) ? agentsRes.data : []);
        }
      } catch (loadError) {
        if (isMounted) {
          setError(loadError.response?.data?.message || 'Failed to load dashboard data');
          setTickets([]);
          setStats({ total: 0, open: 0, closed: 0, inProgress: 0 });
          setTopAgents([]);
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadDashboardData();

    return () => {
      isMounted = false;
    };
  }, []);

  const filteredTickets = useMemo(
    () =>
      tickets.filter((ticket) => {
        const title = String(ticket.title || '').toLowerCase();
        const requester = String(ticket.requester || ticket.requester_name || '').toLowerCase();
        const identifier = String(ticket.id || ticket.ticket_number || '').toLowerCase();

        return title.includes(query.toLowerCase()) || requester.includes(query.toLowerCase()) || identifier.includes(query.toLowerCase());
      }),
    [query],
  );

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900">
      <div className="grid min-h-screen lg:grid-cols-[280px_1fr]">
        <aside className="border-r border-slate-200 bg-slate-950 px-5 py-6 text-slate-300 shadow-2xl shadow-slate-900/10">
          <div className="mb-8 flex items-center gap-3 px-2">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-500/15 text-indigo-300 ring-1 ring-inset ring-indigo-400/30">
              <Ticket className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-semibold text-white">TicketFlow Pro</p>
              <p className="text-xs text-slate-400">Operations Dashboard</p>
            </div>
          </div>

          <nav className="space-y-2">
            {navigation.map((item) => {
              const Icon = item.icon;

              return (
                <button
                  key={item.label}
                  className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-medium transition ${item.active ? 'bg-white/10 text-white shadow-lg shadow-black/10' : 'text-slate-400 hover:bg-white/5 hover:text-white'}`}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="mt-10 rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur">
            <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Signed in as</p>
            <p className="mt-2 text-sm font-semibold text-white">{user?.email || 'support@company.com'}</p>
          </div>

          <button
            onClick={handleLogout}
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 bg-transparent px-4 py-3 text-sm font-semibold text-slate-200 transition hover:bg-white/10"
          >
            <LogOut className="h-4 w-4" />
            Logout
          </button>
        </aside>

        <main className="px-4 py-6 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="space-y-6"
          >
            <header className="flex flex-col gap-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-[0_20px_60px_rgba(15,23,42,0.08)] lg:flex-row lg:items-center lg:justify-between">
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
            </header>

            <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              {[
                { label: 'Total Tickets', value: stats.total, icon: Ticket, tone: 'bg-indigo-50 text-indigo-600' },
                { label: 'Open', value: stats.open, icon: CircleAlert, tone: 'bg-amber-50 text-amber-600' },
                { label: 'In Progress', value: stats.inProgress, icon: Clock3, tone: 'bg-sky-50 text-sky-600' },
                { label: 'Closed', value: stats.closed, icon: CheckCircle2, tone: 'bg-emerald-50 text-emerald-600' },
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
                      </div>
                      <div className={`flex h-11 w-11 items-center justify-center rounded-2xl ${stat.tone}`}>
                        <Icon className="h-5 w-5" />
                      </div>
                    </div>
                  </motion.article>
                );
              })}
            </section>

            <section className="rounded-3xl border border-slate-200 bg-white shadow-[0_20px_60px_rgba(15,23,42,0.08)]">
              <div className="border-b border-slate-200 px-6 py-5">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-50 text-purple-600">
                    <Users className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="text-lg font-semibold text-slate-900">Top Agents</h2>
                    <p className="text-sm text-slate-500">Agents with the most resolved tickets.</p>
                  </div>
                </div>
              </div>

              <div className="overflow-x-auto">
                {topAgents.length === 0 ? (
                  <div className="px-6 py-8 text-center text-slate-500">
                    No agent data available
                  </div>
                ) : (
                  <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                    <thead className="bg-slate-50 text-slate-500">
                      <tr>
                        <th className="px-6 py-4 font-medium">Agent Name</th>
                        <th className="px-6 py-4 font-medium">Email</th>
                        <th className="px-6 py-4 font-medium text-right">Resolved Tickets</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 bg-white">
                      {topAgents.map((agent, index) => (
                        <tr key={agent.agentId} className="transition hover:bg-slate-50/80">
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-indigo-400 to-purple-500 text-xs font-semibold text-white">
                                {index + 1}
                              </div>
                              <div className="font-medium text-slate-900">{agent.agentName}</div>
                            </div>
                          </td>
                          <td className="px-6 py-4 text-slate-600">{agent.agentEmail}</td>
                          <td className="px-6 py-4 text-right">
                            <span className="inline-flex items-center justify-center rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-200">
                              {agent.resolvedCount}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </section>

            <section className="rounded-3xl border border-slate-200 bg-white shadow-[0_20px_60px_rgba(15,23,42,0.08)]">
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
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 bg-white">
                    <AnimatePresence>
                      {isLoading ? (
                        <tr>
                          <td className="px-6 py-8 text-slate-500" colSpan={4}>
                            Loading tickets...
                          </td>
                        </tr>
                      ) : error ? (
                        <tr>
                          <td className="px-6 py-8 text-rose-600" colSpan={4}>
                            {error}
                          </td>
                        </tr>
                      ) : (
                        filteredTickets.map((ticket, index) => (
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
                          </motion.tr>
                        ))
                      )}
                    </AnimatePresence>
                  </tbody>
                </table>
              </div>
            </section>
          </motion.div>
        </main>
      </div>
    </div>
  );
}