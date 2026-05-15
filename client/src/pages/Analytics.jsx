import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { AlertCircle, BarChart3, Clock3, Ticket, Users } from 'lucide-react';
import api from '../api/axios.js';

function normalizeValue(value) {
  return String(value || '').trim().toLowerCase().replace(/\s+/g, '_');
}

function cardTone(priority) {
  switch (normalizeValue(priority)) {
    case 'low':
      return 'bg-emerald-50 text-emerald-700 ring-emerald-200';
    case 'medium':
      return 'bg-amber-50 text-amber-700 ring-amber-200';
    case 'high':
      return 'bg-rose-50 text-rose-700 ring-rose-200';
    default:
      return 'bg-slate-100 text-slate-700 ring-slate-200';
  }
}

export default function Analytics() {
  const [tickets, setTickets] = useState([]);
  const [topAgents, setTopAgents] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [ticketsError, setTicketsError] = useState('');
  const [agentsError, setAgentsError] = useState('');

  useEffect(() => {
    let isMounted = true;

    async function loadAnalytics() {
      try {
        setIsLoading(true);
        setTicketsError('');
        setAgentsError('');

        const [ticketsResult, agentsResult] = await Promise.allSettled([
          api.get('/tickets'),
          api.get('/tickets/stats/top-agents'),
        ]);

        if (isMounted) {
          if (ticketsResult.status === 'fulfilled') {
            setTickets(Array.isArray(ticketsResult.value.data) ? ticketsResult.value.data : []);
          } else {
            setTickets([]);
            setTicketsError(ticketsResult.reason?.response?.data?.message || 'Failed to load ticket analytics');
          }

          if (agentsResult.status === 'fulfilled') {
            setTopAgents(Array.isArray(agentsResult.value.data) ? agentsResult.value.data : []);
          } else {
            setTopAgents([]);
            setAgentsError(agentsResult.reason?.response?.data?.message || 'Failed to fetch top agents');
          }
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadAnalytics();

    return () => {
      isMounted = false;
    };
  }, []);

  const priorityCounts = useMemo(() => {
    const summary = { Low: 0, Medium: 0, High: 0 };

    tickets.forEach((ticket) => {
      const priority = normalizeValue(ticket.priority);

      if (priority === 'low') {
        summary.Low += 1;
      }

      if (priority === 'medium') {
        summary.Medium += 1;
      }

      if (priority === 'high' || priority === 'urgent') {
        summary.High += 1;
      }
    });

    return summary;
  }, [tickets]);

  const totalTickets = tickets.length;

  const visibleAgents = topAgents.slice(0, 5);

  return (
    <div className="space-y-6">
      <motion.header
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-3xl border border-slate-200 bg-white p-6 shadow-[0_20px_60px_rgba(15,23,42,0.08)]"
      >
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 ring-1 ring-inset ring-indigo-100">
            <BarChart3 className="h-6 w-6" />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-500">Performance Analytics</p>
            <h1 className="mt-1 text-3xl font-semibold tracking-tight text-slate-900">Analytics</h1>
            <p className="mt-2 text-sm leading-6 text-slate-500">Track ticket distribution by priority and identify the top performing agents.</p>
          </div>
        </div>
      </motion.header>

      <section className="grid gap-4 md:grid-cols-3">
        {[
          { label: 'Total Tickets', value: totalTickets, icon: Ticket, tone: 'bg-indigo-50 text-indigo-600' },
          { label: 'Low Priority', value: priorityCounts.Low, icon: Ticket, tone: cardTone('Low') },
          { label: 'Medium Priority', value: priorityCounts.Medium, icon: Clock3, tone: cardTone('Medium') },
          { label: 'High Priority', value: priorityCounts.High, icon: AlertCircle, tone: cardTone('High') },
        ].map((item) => {
          const Icon = item.icon;

          return (
            <motion.article
              key={item.label}
              whileHover={{ y: -3 }}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_14px_40px_rgba(15,23,42,0.06)]"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm font-medium text-slate-500">{item.label}</p>
                  <p className="mt-2 text-3xl font-semibold tracking-tight text-slate-900">{isLoading ? '—' : item.value}</p>
                  <p className="mt-2 text-xs text-slate-500">Ticket counts by priority</p>
                </div>
                <div className={`flex h-11 w-11 items-center justify-center rounded-2xl ring-1 ring-inset ${item.tone}`}>
                  <Icon className="h-5 w-5" />
                </div>
              </div>
            </motion.article>
          );
        })}
      </section>

      <section className="rounded-3xl border border-slate-200 bg-white shadow-[0_20px_60px_rgba(15,23,42,0.08)] overflow-hidden">
        <div className="border-b border-slate-200 px-6 py-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
              <Users className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-slate-900">Top 5 Agents</h2>
              <p className="text-sm text-slate-500">Agents with the highest resolved ticket count.</p>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          {agentsError ? (
            <div className="px-6 py-8 text-sm text-rose-600">{agentsError}</div>
          ) : visibleAgents.length === 0 && !isLoading ? (
            <div className="px-6 py-8 text-sm text-slate-500">No agent data available</div>
          ) : (
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-slate-50 text-slate-500">
                <tr>
                  <th className="px-6 py-4 font-medium">Agent</th>
                  <th className="px-6 py-4 font-medium">Email</th>
                  <th className="px-6 py-4 font-medium text-right">Resolved Tickets</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {visibleAgents.map((agent, index) => (
                  <tr key={agent.agentId || index} className="transition hover:bg-slate-50/80">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-linear-to-br from-indigo-400 to-purple-500 text-xs font-semibold text-white">
                          {index + 1}
                        </div>
                        <div className="font-medium text-slate-900">{agent.agentName || 'Unknown Agent'}</div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-slate-600">{agent.agentEmail || '—'}</td>
                    <td className="px-6 py-4 text-right">
                      <span className="inline-flex items-center justify-center rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-200">
                        {agent.resolvedCount ?? 0}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </section>
    </div>
  );
}
