import { useEffect, useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Search, AlertCircle, X, Send, Loader, Pencil, Trash2 } from 'lucide-react';
import api from '../api/axios.js';

const PRIORITIES = [
  { label: 'All Priorities', value: '' },
  { label: 'Low', value: 'low' },
  { label: 'Medium', value: 'medium' },
  { label: 'High', value: 'high' },
  { label: 'Urgent', value: 'urgent' },
];
const STATUSES = [
  { label: 'All Statuses', value: '' },
  { label: 'Open', value: 'open' },
  { label: 'In Progress', value: 'in_progress' },
  { label: 'Resolved', value: 'resolved' },
  { label: 'Closed', value: 'closed' },
];
const TICKET_STATUSES = ['Open', 'Closed', 'In Progress'];

function normalizeTicketValue(value) {
  return String(value || '').trim().toLowerCase().replace(/\s+/g, '_');
}

function formatTicketLabel(value) {
  return String(value || '')
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

// TicketDetails Component
export function TicketDetails() {
  const { ticketId } = useParams();
  const navigate = useNavigate();
  const [ticket, setTicket] = useState(null);
  const [comments, setComments] = useState([]);
  const [agents, setAgents] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [commentText, setCommentText] = useState('');
  const [isSubmittingComment, setIsSubmittingComment] = useState(false);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  const [isAssigning, setIsAssigning] = useState(false);

  useEffect(() => {
    loadTicketDetails();
    loadAgents();
  }, [ticketId]);

  const loadTicketDetails = async () => {
    try {
      setIsLoading(true);
      setError('');
      const [ticketRes, commentsRes] = await Promise.all([
        api.get(`/tickets/${ticketId}`),
        api.get(`/tickets/${ticketId}/comments`),
      ]);
      setTicket(ticketRes.data);
      setComments(Array.isArray(commentsRes.data) ? commentsRes.data : []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load ticket');
    } finally {
      setIsLoading(false);
    }
  };

  const loadAgents = async () => {
    try {
      const response = await api.get('/tickets/stats/top-agents');
      if (Array.isArray(response.data)) {
        setAgents(response.data.map((agent) => ({
          id: agent.agentId,
          name: agent.agentName,
          email: agent.agentEmail,
        })));
      }
    } catch (err) {
      console.warn('Failed to load agents:', err.message);
    }
  };

  const handleStatusChange = async (newStatus) => {
    if (newStatus === 'Closed' && ticket?.status !== 'Resolved') {
      setError('Ticket can only be closed if its status is Resolved');
      return;
    }

    try {
      setIsUpdatingStatus(true);
      const response = await api.patch(`/tickets/${ticketId}`, { status: newStatus });
      setTicket(response.data.ticket);
      setError('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update status');
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  const handleAssignTicket = async (agentId) => {
    try {
      setIsAssigning(true);
      const response = await api.patch(`/tickets/${ticketId}/assign`, { assignedTo: agentId || null });
      setTicket(response.data.ticket);
      setError('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to assign ticket');
    } finally {
      setIsAssigning(false);
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;

    try {
      setIsSubmittingComment(true);
      await api.post(`/tickets/${ticketId}/comments`, { text: commentText });
      setCommentText('');
      await loadTicketDetails();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add comment');
    } finally {
      setIsSubmittingComment(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader className="h-6 w-6 animate-spin text-indigo-600" />
      </div>
    );
  }

  if (!ticket) {
    return (
      <div className="rounded-lg border border-rose-200 bg-rose-50 p-4">
        <p className="text-sm text-rose-700">Ticket not found</p>
      </div>
    );
  }

  const isClosed = ticket.status === 'Closed';
  const canClose = ticket.status === 'Resolved';

  return (
    <div className="space-y-6">
      {/* Error Alert */}
      {error && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 p-4 flex items-start gap-3">
          <AlertCircle className="h-5 w-5 text-rose-600 flex-shrink-0 mt-0.5" />
          <p className="text-sm text-rose-700">{error}</p>
        </div>
      )}

      {/* Ticket Header */}
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-[0_20px_60px_rgba(15,23,42,0.08)]">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="flex-1">
            <h1 className="text-3xl font-semibold text-slate-900">{ticket.title || ticket.subject || 'Untitled'}</h1>
            <p className="mt-2 text-sm text-slate-500">ID: {ticket.id}</p>
            {ticket.description && (
              <p className="mt-4 text-slate-600">{ticket.description}</p>
            )}
          </div>
          <div className="flex items-center gap-3">
            <span className={`inline-flex rounded-full px-4 py-2 text-sm font-semibold ring-1 ring-inset ${
              ticket.status === 'Open' ? 'bg-rose-50 text-rose-700 ring-rose-200' :
              ticket.status === 'In Progress' ? 'bg-blue-50 text-blue-700 ring-blue-200' :
              ticket.status === 'Resolved' ? 'bg-purple-50 text-purple-700 ring-purple-200' :
              'bg-emerald-50 text-emerald-700 ring-emerald-200'
            }`}>
              {ticket.status || 'Unknown'}
            </span>
          </div>
        </div>
      </div>

      {/* Ticket Details Grid */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Left Column */}
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-[0_20px_60px_rgba(15,23,42,0.08)]">
          <h2 className="text-lg font-semibold text-slate-900 mb-4">Details</h2>
          <div className="space-y-4">
            <div>
              <p className="text-sm font-medium text-slate-500">Priority</p>
              <p className={`mt-1 inline-flex rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-inset ${
                ticket.priority === 'Urgent' ? 'bg-red-50 text-red-700 ring-red-200' :
                ticket.priority === 'High' ? 'bg-orange-50 text-orange-700 ring-orange-200' :
                ticket.priority === 'Medium' ? 'bg-yellow-50 text-yellow-700 ring-yellow-200' :
                'bg-green-50 text-green-700 ring-green-200'
              }`}>
                {ticket.priority || 'Medium'}
              </p>
            </div>
            <div>
              <p className="text-sm font-medium text-slate-500">Requester</p>
              <p className="mt-1 text-slate-900">{ticket.requester || 'Unknown'}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-slate-500">Created</p>
              <p className="mt-1 text-slate-900">{new Date(ticket.created_at || Date.now()).toLocaleDateString()}</p>
            </div>
          </div>
        </div>

        {/* Right Column - Actions */}
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-[0_20px_60px_rgba(15,23,42,0.08)]">
          <h2 className="text-lg font-semibold text-slate-900 mb-4">Actions</h2>
          <div className="space-y-4">
            {/* Status Update */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Update Status</label>
              <select
                value={ticket.status || 'Open'}
                onChange={(e) => handleStatusChange(e.target.value)}
                disabled={isUpdatingStatus}
                className="w-full rounded-lg border border-slate-200 bg-white py-2 px-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 disabled:opacity-50"
              >
                {STATUSES.map((status) => {
                  const isDisabled = status === 'Closed' && !canClose;
                  return (
                    <option key={status} value={status} disabled={isDisabled}>
                      {status}{isDisabled ? ' (requires Resolved status)' : ''}
                    </option>
                  );
                })}
              </select>
            </div>

            {/* Assign To */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Assign To</label>
              <select
                value={ticket.assigned_to || ticket.assignedTo || ''}
                onChange={(e) => handleAssignTicket(e.target.value)}
                disabled={isAssigning}
                className="w-full rounded-lg border border-slate-200 bg-white py-2 px-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 disabled:opacity-50"
              >
                <option value="">Unassigned</option>
                {agents.map((agent) => (
                  <option key={agent.id} value={agent.id}>
                    {agent.name} ({agent.email})
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Comments Section */}
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-[0_20px_60px_rgba(15,23,42,0.08)]">
        <h2 className="text-lg font-semibold text-slate-900 mb-4">Comments</h2>

        {/* Comment Input - Disabled when Closed */}
        {!isClosed && (
          <form onSubmit={handleAddComment} className="mb-6">
            <div className="flex gap-3">
              <textarea
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Add a comment..."
                rows="3"
                className="flex-1 rounded-lg border border-slate-200 bg-white py-2 px-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
              />
              <button
                type="submit"
                disabled={isSubmittingComment || !commentText.trim()}
                className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-50 h-fit"
              >
                <Send className="h-4 w-4" />
                Add
              </button>
            </div>
          </form>
        )}

        {isClosed && (
          <div className="mb-6 rounded-lg border border-slate-200 bg-slate-50 p-4">
            <p className="text-sm text-slate-600">Comments are disabled for closed tickets.</p>
          </div>
        )}

        {/* Comments List */}
        <div className="space-y-4">
          <AnimatePresence>
            {comments.length === 0 ? (
              <p className="text-sm text-slate-500 py-4">No comments yet</p>
            ) : (
              comments.map((comment, idx) => (
                <motion.div
                  key={comment.id || idx}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="rounded-lg border border-slate-200 bg-slate-50 p-4"
                >
                  <div className="flex items-start justify-between mb-2">
                    <p className="font-medium text-slate-900">{comment.author_name || comment.email || 'Anonymous'}</p>
                    <p className="text-xs text-slate-500">
                      {new Date(comment.created_at).toLocaleDateString()}
                    </p>
                  </div>
                  <p className="text-slate-700">{comment.text || comment.content}</p>
                </motion.div>
              ))
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

// TicketList Component
export function TicketList() {
  const navigate = useNavigate();
  const [tickets, setTickets] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({ title: '', description: '', priority: 'medium', status: 'open' });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingTicketId, setEditingTicketId] = useState(null);
  const [editFormData, setEditFormData] = useState({ title: '', description: '', priority: 'medium', status: 'open' });
  const [isSavingEdit, setIsSavingEdit] = useState(false);

  useEffect(() => {
    loadTickets();
  }, []);

  const loadTickets = async () => {
    try {
      setIsLoading(true);
      setError('');

      const response = await api.get('/tickets');
      setTickets(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load tickets');
      setTickets([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateTicket = async (e) => {
    if (e && typeof e.preventDefault === 'function') e.preventDefault();

    if (!formData.title.trim() || !formData.description.trim()) {
      setError('Title and description are required');
      return;
    }

    try {
      setIsSubmitting(true);
      await api.post('/tickets', {
        title: formData.title,
        description: formData.description,
        priority: formData.priority,
        status: formData.status,
      });

      setFormData({ title: '', description: '', priority: 'medium', status: 'open' });
      setShowModal(false);
      await loadTickets();
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to create ticket');
      console.error('Create ticket error:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const openEditModal = (ticket) => {
    setEditingTicketId(ticket.id);
    setEditFormData({
      title: ticket.title || ticket.subject || '',
      description: ticket.description || '',
      priority: normalizeTicketValue(ticket.priority) || 'medium',
      status: normalizeTicketValue(ticket.status) || 'open',
    });
    setIsEditModalOpen(true);
  };

  const handleUpdateTicket = async (e) => {
    if (e && typeof e.preventDefault === 'function') e.preventDefault();

    if (!editingTicketId) return;

    if (!editFormData.title.trim() || !editFormData.description.trim()) {
      setError('Title and description are required');
      return;
    }

    try {
      setIsSavingEdit(true);
      await api.patch(`/tickets/${editingTicketId}`, {
        title: editFormData.title,
        description: editFormData.description,
        priority: editFormData.priority,
        status: editFormData.status,
      });

      setIsEditModalOpen(false);
      setEditingTicketId(null);
      await loadTickets();
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to update ticket');
      console.error('Update ticket error:', err);
    } finally {
      setIsSavingEdit(false);
    }
  };

  const handleDeleteTicket = async (ticketId) => {
    const confirmDelete = window.confirm('Delete this ticket permanently?');
    if (!confirmDelete) return;

    try {
      await api.delete(`/tickets/${ticketId}`);
      await loadTickets();
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to delete ticket');
      console.error('Delete ticket error:', err);
    }
  };

  const priorityColor = (priority) => {
    switch (normalizeTicketValue(priority)) {
      case 'urgent':
        return 'bg-red-50 text-red-700 ring-red-200';
      case 'high':
        return 'bg-orange-50 text-orange-700 ring-orange-200';
      case 'medium':
        return 'bg-yellow-50 text-yellow-700 ring-yellow-200';
      case 'low':
        return 'bg-green-50 text-green-700 ring-green-200';
      default:
        return 'bg-slate-100 text-slate-700 ring-slate-200';
    }
  };

  const statusColor = (status) => {
    switch (normalizeTicketValue(status)) {
      case 'open':
        return 'bg-rose-50 text-rose-700 ring-rose-200';
      case 'closed':
        return 'bg-emerald-50 text-emerald-700 ring-emerald-200';
      case 'in_progress':
        return 'bg-blue-50 text-blue-700 ring-blue-200';
      default:
        return 'bg-slate-100 text-slate-700 ring-slate-200';
    }
  };

  const filteredTickets = tickets.filter((ticket) => {
    const searchValue = search.trim().toLowerCase();
    const ticketStatus = normalizeTicketValue(ticket.status);
    const ticketPriority = normalizeTicketValue(ticket.priority);
    const title = String(ticket.title || ticket.subject || '').toLowerCase();
    const description = String(ticket.description || '').toLowerCase();

    const matchesSearch = !searchValue || title.includes(searchValue) || description.includes(searchValue);
    const matchesStatus = !statusFilter || ticketStatus === statusFilter;
    const matchesPriority = !priorityFilter || ticketPriority === priorityFilter;

    return matchesSearch && matchesStatus && matchesPriority;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-[0_20px_60px_rgba(15,23,42,0.08)]">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h1 className="text-3xl font-semibold text-slate-900">Tickets</h1>
            <p className="mt-1 text-sm text-slate-500">Manage and track all support tickets</p>
          </div>
          <button
            onClick={() => setShowModal(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700"
          >
            <Plus className="h-4 w-4" />
            New Ticket
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-[0_20px_60px_rgba(15,23,42,0.08)]">
        <div className="flex flex-col gap-4 md:flex-row md:items-end">
          {/* Search */}
          <div className="flex-1">
            <label className="block text-sm font-medium text-slate-700 mb-2">Search</label>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search by title or description..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pl-10 pr-4 text-sm outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-100"
              />
            </div>
          </div>

          {/* Status Filter */}
          <div className="flex-1">
            <label className="block text-sm font-medium text-slate-700 mb-2">Status</label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white py-2 px-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
            >
              {STATUSES.map((status) => (
                <option key={status.value || 'all-statuses'} value={status.value}>
                  {status.label}
                </option>
              ))}
            </select>
          </div>

          {/* Priority Filter */}
          <div className="flex-1">
            <label className="block text-sm font-medium text-slate-700 mb-2">Priority</label>
            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white py-2 px-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
            >
              {PRIORITIES.map((priority) => (
                <option key={priority.value || 'all-priorities'} value={priority.value}>
                  {priority.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 p-4 flex items-start gap-3">
          <AlertCircle className="h-5 w-5 text-rose-600 flex-shrink-0 mt-0.5" />
          <p className="text-sm text-rose-700">{error}</p>
        </div>
      )}

      {/* Table */}
      <div className="rounded-3xl border border-slate-200 bg-white shadow-[0_20px_60px_rgba(15,23,42,0.08)] overflow-hidden">
        <div className="overflow-x-auto">
          {isLoading ? (
            <div className="px-6 py-12 text-center text-slate-500">Loading tickets...</div>
          ) : filteredTickets.length === 0 ? (
            <div className="px-6 py-12 text-center text-slate-500">No tickets found</div>
          ) : (
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-slate-50 text-slate-500">
                <tr>
                  <th className="px-6 py-4 font-medium">Title</th>
                  <th className="px-6 py-4 font-medium">Priority</th>
                  <th className="px-6 py-4 font-medium">Status</th>
                  <th className="px-6 py-4 font-medium">Assigned To</th>
                  <th className="px-6 py-4 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                <AnimatePresence>
                  {filteredTickets.map((ticket, idx) => (
                    <motion.tr
                      key={ticket.id || idx}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      onClick={() => navigate(`/dashboard/tickets/${ticket.id}`)}
                      className="transition hover:bg-slate-50/80 cursor-pointer"
                    >
                      <td className="px-6 py-4 font-medium text-slate-900">{ticket.title || ticket.subject || 'Untitled'}</td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-inset ${priorityColor(ticket.priority)}`}>
                          {formatTicketLabel(ticket.priority || 'medium')}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-inset ${statusColor(ticket.status)}`}>
                          {formatTicketLabel(ticket.status || 'open')}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-slate-600">{ticket.assigned_to || ticket.assignedTo || '—'}</td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              openEditModal(ticket);
                            }}
                            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteTicket(ticket.id);
                            }}
                            className="inline-flex items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 transition hover:bg-rose-100"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            Delete
                          </button>
                        </div>
                      </td>
                    </motion.tr>
                  ))}
                </AnimatePresence>
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Create Ticket Modal */}
      <AnimatePresence>
        {showModal && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowModal(false)}
              className="fixed inset-0 z-40 bg-black/50"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="fixed left-1/2 top-1/2 z-50 w-full max-w-md -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-slate-200 bg-white p-6 shadow-lg"
            >
              <div className="mb-6 flex items-center justify-between">
                <h2 className="text-xl font-semibold text-slate-900">Create New Ticket</h2>
                <button
                  onClick={() => setShowModal(false)}
                  className="text-slate-400 hover:text-slate-600 transition"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <form id="create-ticket-form" onSubmit={handleCreateTicket} onKeyDown={(e) => {
                // Submit on Enter except when focused inside a textarea
                if (e.key === 'Enter' && e.target.tagName !== 'TEXTAREA') {
                  handleCreateTicket(e);
                }
              }} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Title</label>
                  <input
                    type="text"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    placeholder="Ticket title"
                    className="w-full rounded-lg border border-slate-200 bg-white py-2 px-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Description</label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Describe the issue..."
                    rows="4"
                    className="w-full rounded-lg border border-slate-200 bg-white py-2 px-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Status</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    className="w-full rounded-lg border border-slate-200 bg-white py-2 px-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
                  >
                    {STATUSES.filter((status) => status.value).map((status) => (
                      <option key={status.value} value={status.value}>
                        {status.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Priority</label>
                  <select
                    value={formData.priority}
                    onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                    className="w-full rounded-lg border border-slate-200 bg-white py-2 px-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
                  >
                    {PRIORITIES.filter((priority) => priority.value).map((priority) => (
                      <option key={priority.value} value={priority.value}>
                        {priority.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex gap-3 pt-4">
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="flex-1 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={(e) => handleCreateTicket(e)}
                    disabled={isSubmitting}
                    className="flex-1 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-700 disabled:opacity-50"
                  >
                    {isSubmitting ? 'Creating...' : 'Create Ticket'}
                  </button>
                </div>
              </form>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isEditModalOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsEditModalOpen(false)}
              className="fixed inset-0 z-40 bg-black/50"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="fixed left-1/2 top-1/2 z-50 w-full max-w-md -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-slate-200 bg-white p-6 shadow-lg"
            >
              <div className="mb-6 flex items-center justify-between">
                <h2 className="text-xl font-semibold text-slate-900">Edit Ticket</h2>
                <button
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                  className="text-slate-400 hover:text-slate-600 transition"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <form onSubmit={handleUpdateTicket} className="space-y-4">
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">Title</label>
                  <input
                    type="text"
                    value={editFormData.title}
                    onChange={(e) => setEditFormData({ ...editFormData, title: e.target.value })}
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">Description</label>
                  <textarea
                    rows="4"
                    value={editFormData.description}
                    onChange={(e) => setEditFormData({ ...editFormData, description: e.target.value })}
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">Status</label>
                  <select
                    value={editFormData.status}
                    onChange={(e) => setEditFormData({ ...editFormData, status: e.target.value })}
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
                  >
                    {STATUSES.filter((status) => status.value).map((status) => (
                      <option key={status.value} value={status.value}>
                        {status.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">Priority</label>
                  <select
                    value={editFormData.priority}
                    onChange={(e) => setEditFormData({ ...editFormData, priority: e.target.value })}
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
                  >
                    {PRIORITIES.filter((priority) => priority.value).map((priority) => (
                      <option key={priority.value} value={priority.value}>
                        {priority.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex gap-3 pt-4">
                  <button
                    type="button"
                    onClick={() => setIsEditModalOpen(false)}
                    className="flex-1 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSavingEdit}
                    className="flex-1 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-700 disabled:opacity-50"
                  >
                    {isSavingEdit ? 'Saving...' : 'Save Changes'}
                  </button>
                </div>
              </form>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function Tickets() {
  return <TicketList />;
}
