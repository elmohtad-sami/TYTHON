const db = require('../config/db');

async function getTableColumns(tableName) {
  const result = await db.query(
    `SELECT column_name
     FROM information_schema.columns
     WHERE table_schema = 'public' AND table_name = $1`,
    [tableName],
  );

  return result.rows.map((row) => row.column_name);
}

function getUserRequesterExpression(userColumns) {
  if (userColumns.includes('full_name')) {
    return 'u.full_name';
  }

  if (userColumns.includes('name')) {
    return 'u.name';
  }

  if (userColumns.includes('first_name') && userColumns.includes('last_name')) {
    return "TRIM(CONCAT_WS(' ', u.first_name, u.last_name))";
  }

  if (userColumns.includes('email')) {
    return 'u.email';
  }

  return "'Unknown requester'";
}

function getUserAgentExpression(userColumns) {
  if (userColumns.includes('full_name')) {
    return 'u.full_name';
  }

  if (userColumns.includes('name')) {
    return 'u.name';
  }

  if (userColumns.includes('first_name') && userColumns.includes('last_name')) {
    return "TRIM(CONCAT_WS(' ', u.first_name, u.last_name))";
  }

  if (userColumns.includes('email')) {
    return 'u.email';
  }

  return "CONCAT('Agent ', t.assigned_to::text)";
}

function getRequesterExpression(ticketColumns, userColumns) {
  if (ticketColumns.includes('requester_name')) {
    return 't.requester_name';
  }

  if (ticketColumns.includes('requester_full_name')) {
    return 't.requester_full_name';
  }

  if (ticketColumns.includes('requester_first_name') && ticketColumns.includes('requester_last_name')) {
    return "TRIM(CONCAT_WS(' ', t.requester_first_name, t.requester_last_name))";
  }

  if (ticketColumns.includes('requester_id')) {
    return getUserRequesterExpression(userColumns);
  }

  if (ticketColumns.includes('requester_email')) {
    return 't.requester_email';
  }

  return "'Unknown requester'";
}

function getStatusColumn(columns) {
  if (columns.includes('status')) {
    return 'status';
  }

  if (columns.includes('ticket_status')) {
    return 'ticket_status';
  }

  return null;
}

function normalizeStatusExpression(columnName) {
  return `LOWER(REPLACE(COALESCE(${columnName}, ''), ' ', '_'))`;
}

function normalizeTicketInput(value) {
  return String(value || '').trim().toLowerCase().replace(/\s+/g, '_');
}

function titleCaseTicketValue(value) {
  const normalized = normalizeTicketInput(value);

  switch (normalized) {
    case 'low':
      return 'Low';
    case 'medium':
      return 'Medium';
    case 'high':
      return 'High';
    case 'urgent':
      return 'Urgent';
    case 'in_progress':
      return 'In Progress';
    case 'resolved':
      return 'Resolved';
    case 'closed':
      return 'Closed';
    case 'open':
    default:
      return 'Open';
  }
}

exports.getAllTickets = async (req, res) => {
  try {
    const { status, priority, assignedTo, search } = req.query || {};
    const ticketColumns = await getTableColumns('tickets');
    const userColumns = ticketColumns.includes('requester_id') ? await getTableColumns('users') : [];
    const requesterExpression = getRequesterExpression(ticketColumns, userColumns);
    const hasRequesterJoin = ticketColumns.includes('requester_id');
    const statusColumn = getStatusColumn(ticketColumns);
    const priorityColumn = ticketColumns.includes('priority') ? 'priority' : null;
    const assignedColumn = ticketColumns.includes('assigned_to') ? 'assigned_to' : ticketColumns.includes('agent_id') ? 'agent_id' : null;
    const titleColumn = ticketColumns.includes('title') ? 'title' : ticketColumns.includes('subject') ? 'subject' : null;

    let query = `
      SELECT
        t.*,
        ${requesterExpression} AS requester
      FROM tickets t
      ${hasRequesterJoin ? 'LEFT JOIN users u ON u.id = t.requester_id' : ''}
      WHERE 1=1
    `;
    const params = [];
    let paramIndex = 1;

    if (status && statusColumn) {
      query += ` AND t.${statusColumn} = $${paramIndex}`;
      params.push(status);
      paramIndex++;
    }

    if (priority && priorityColumn) {
      query += ` AND t.${priorityColumn} = $${paramIndex}`;
      params.push(priority);
      paramIndex++;
    }

    if (assignedTo && assignedColumn) {
      query += ` AND t.${assignedColumn} = $${paramIndex}`;
      params.push(assignedTo);
      paramIndex++;
    }

    if (search && titleColumn) {
      query += ` AND (t.${titleColumn} ILIKE $${paramIndex} OR t.description ILIKE $${paramIndex})`;
      params.push(`%${search}%`);
      paramIndex++;
    }

    query += ` ORDER BY t.id DESC`;

    const result = await db.query(query, params);

    return res.json(result.rows);
  } catch (error) {
    console.error('Get tickets error:', error.message);
    return res.status(500).json({ message: 'Failed to fetch tickets', error: error.message });
  }
};

exports.updateTicketStatus = async (req, res) => {
  const { id } = req.params;
  const { status } = req.body || {};

  if (!status || !['Open', 'Closed'].includes(status)) {
    return res.status(400).json({ message: 'Status must be either Open or Closed' });
  }

  try {
    const columns = await getTableColumns('tickets');
    const statusColumn = getStatusColumn(columns);

    if (!statusColumn) {
      return res.status(500).json({ message: 'Tickets table does not have a status column' });
    }

    const updated = await db.query(
      `UPDATE tickets
       SET ${statusColumn} = $1
       WHERE id = $2
       RETURNING *`,
      [status, id],
    );

    if (updated.rows.length === 0) {
      return res.status(404).json({ message: 'Ticket not found' });
    }

    return res.json({ message: 'Ticket updated successfully', ticket: updated.rows[0] });
  } catch (error) {
    console.error('Update ticket error:', error.message);
    return res.status(500).json({ message: 'Failed to update ticket', error: error.message });
  }
};

exports.getTicketStats = async (req, res) => {
  try {
    const columns = await getTableColumns('tickets');
    const statusColumn = getStatusColumn(columns);

    if (!statusColumn) {
      return res.json({ total: 0, open: 0, closed: 0, inProgress: 0 });
    }

    const normalizedStatus = normalizeStatusExpression(statusColumn);

    const result = await db.query(
      `SELECT
        COUNT(*) as total,
        COUNT(CASE WHEN ${normalizedStatus} = 'open' THEN 1 END) as open,
        COUNT(CASE WHEN ${normalizedStatus} = 'closed' THEN 1 END) as closed,
        COUNT(CASE WHEN ${normalizedStatus} = 'in_progress' THEN 1 END) as in_progress
      FROM tickets`,
    );

    const stats = result.rows[0] || { total: 0, open: 0, closed: 0, in_progress: 0 };

    return res.json({
      total: parseInt(stats.total) || 0,
      open: parseInt(stats.open) || 0,
      closed: parseInt(stats.closed) || 0,
      inProgress: parseInt(stats.in_progress) || 0,
    });
  } catch (error) {
    console.error('Get stats error:', error.message);
    return res.status(500).json({ message: 'Failed to fetch stats', error: error.message });
  }
};

exports.getTopAgents = async (req, res) => {
  try {
    const columns = await getTableColumns('tickets');
    const statusColumn = getStatusColumn(columns);
    const hasAssignedAgent = columns.includes('assigned_to') || columns.includes('agent_id');

    if (!statusColumn || !hasAssignedAgent) {
      return res.json([]);
    }

    const agentColumn = columns.includes('assigned_to') ? 'assigned_to' : 'agent_id';
    const normalizedStatus = normalizeStatusExpression(statusColumn);
    const userColumns = await getTableColumns('users');
    const agentNameExpression = getUserAgentExpression(userColumns);
    const agentEmailExpression = userColumns.includes('email') ? 'u.email' : "''";

    const result = await db.query(
      `SELECT
        ranked.agent_id,
        ranked.agent_name,
        ranked.agent_email,
        COUNT(CASE WHEN ranked.ticket_status = 'closed' THEN 1 END) as resolved_count
      FROM (
        SELECT
          t.${agentColumn} as agent_id,
          ${agentNameExpression} as agent_name,
          ${agentEmailExpression} as agent_email,
          ${normalizedStatus} as ticket_status
        FROM tickets t
        LEFT JOIN users u ON u.id::text = t.${agentColumn}::text
        WHERE t.${agentColumn} IS NOT NULL
      ) ranked
      GROUP BY ranked.agent_id, ranked.agent_name, ranked.agent_email
      ORDER BY resolved_count DESC
      LIMIT 5`,
    );

    const topAgents = result.rows
      .map((row) => ({
        agentId: row.agent_id,
        agentName: row.agent_name,
        agentEmail: row.agent_email,
        resolvedCount: parseInt(row.resolved_count) || 0,
      }))
      .filter((agent) => agent.resolvedCount > 0);

    return res.json(topAgents);
  } catch (error) {
    console.error('Get top agents error:', error.message);
    return res.status(500).json({ message: 'Failed to fetch top agents', error: error.message });
  }
};

exports.createTicket = async (req, res) => {
  const { title, description, priority, status } = req.body || {};

  if (!title || !description) {
    return res.status(400).json({ message: 'Title and description are required' });
  }

  try {
    const columns = await getTableColumns('tickets');
    const statusColumn = getStatusColumn(columns);
    const priorityColumn = columns.includes('priority') ? 'priority' : null;
    const createdByColumn = columns.includes('created_by') ? 'created_by' : null;
    const normalizedPriority = normalizeTicketInput(priority || 'medium');
    const normalizedStatus = normalizeTicketInput(status || 'open');
    const createdByValue = req.user?.id || null;

    // If the tickets table has a created_by column, prefer to set it from the
    // authenticated user when available. If no authenticated user is present
    // we still allow ticket creation and store NULL for created_by.

    const insertQuery = `
      INSERT INTO tickets (title, description${priorityColumn ? ', ' + priorityColumn : ''}${statusColumn ? ', ' + statusColumn : ''}${createdByColumn ? ', ' + createdByColumn : ''})
      VALUES ($1, $2${priorityColumn ? ', $3' : ''}${statusColumn ? (priorityColumn ? ', $4' : ', $3') : ''}${createdByColumn ? (priorityColumn && statusColumn ? ', $5' : priorityColumn || statusColumn ? ', $4' : ', $3') : ''})
      RETURNING *
    `;

    const params = [title, description];
    if (priorityColumn) {
      params.push(normalizedPriority);
    }
    if (statusColumn) {
      params.push(normalizedStatus);
    }
    if (createdByColumn) {
      params.push(createdByValue);
    }

    const result = await db.query(insertQuery, params);

    return res.status(201).json({
      message: 'Ticket created successfully',
      ticket: result.rows[0],
    });
  } catch (error) {
    console.error('Create ticket error:', error);
    try {
      const fs = require('fs');
      const p = require('path').join(__dirname, '..', '..', 'logs');
      if (!fs.existsSync(p)) fs.mkdirSync(p, { recursive: true });
      const logFile = require('path').join(p, 'create_ticket_errors.log');
      fs.appendFileSync(logFile, `${new Date().toISOString()} - ${error.stack || error.message}\n\n`);
    } catch (writeErr) {
      console.error('Failed to write error log:', writeErr);
    }

    return res.status(500).json({ message: 'Failed to create ticket', error: error.message });
  }
};

exports.getTicketById = async (req, res) => {
  const { id } = req.params;

  try {
    const ticketColumns = await getTableColumns('tickets');
    const userColumns = ticketColumns.includes('requester_id') ? await getTableColumns('users') : [];
    const requesterExpression = getRequesterExpression(ticketColumns, userColumns);
    const hasRequesterJoin = ticketColumns.includes('requester_id');

    const query = `
      SELECT
        t.*,
        ${requesterExpression} AS requester
      FROM tickets t
      ${hasRequesterJoin ? 'LEFT JOIN users u ON u.id = t.requester_id' : ''}
      WHERE t.id = $1
    `;

    const result = await db.query(query, [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Ticket not found' });
    }

    return res.json(result.rows[0]);
  } catch (error) {
    console.error('Get ticket error:', error.message);
    return res.status(500).json({ message: 'Failed to fetch ticket', error: error.message });
  }
};

exports.getComments = async (req, res) => {
  const { id } = req.params;

  try {
    const hasComments = await db.query(
      `SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'comments'`,
    );

    if (hasComments.rows.length === 0) {
      return res.json([]);
    }

    const result = await db.query(
      `SELECT c.*, u.email, COALESCE(u.full_name, u.name, u.email) as author_name
       FROM comments c
       LEFT JOIN users u ON u.id = c.user_id
       WHERE c.ticket_id = $1
       ORDER BY c.created_at DESC`,
      [id],
    );

    return res.json(result.rows);
  } catch (error) {
    console.error('Get comments error:', error.message);
    return res.status(500).json({ message: 'Failed to fetch comments', error: error.message });
  }
};

exports.addComment = async (req, res) => {
  const { id } = req.params;
  const { text } = req.body || {};
  const userId = req.user.id;

  if (!text || !text.trim()) {
    return res.status(400).json({ message: 'Comment text is required' });
  }

  try {
    const hasComments = await db.query(
      `SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'comments'`,
    );

    if (hasComments.rows.length === 0) {
      return res.status(400).json({ message: 'Comments table not found' });
    }

    const result = await db.query(
      `INSERT INTO comments (ticket_id, user_id, text, created_at)
       VALUES ($1, $2, $3, NOW())
       RETURNING *`,
      [id, userId, text.trim()],
    );

    return res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Add comment error:', error.message);
    return res.status(500).json({ message: 'Failed to add comment', error: error.message });
  }
};

exports.updateTicketAssignment = async (req, res) => {
  const { id } = req.params;
  const { assignedTo } = req.body || {};

  try {
    const columns = await getTableColumns('tickets');
    const assignedColumn = columns.includes('assigned_to') ? 'assigned_to' : columns.includes('agent_id') ? 'agent_id' : null;

    if (!assignedColumn) {
      return res.status(400).json({ message: 'Ticket assignment not supported' });
    }

    const result = await db.query(
      `UPDATE tickets SET ${assignedColumn} = $1 WHERE id = $2 RETURNING *`,
      [assignedTo || null, id],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Ticket not found' });
    }

    return res.json({ message: 'Ticket assigned successfully', ticket: result.rows[0] });
  } catch (error) {
    console.error('Update assignment error:', error.message);
    return res.status(500).json({ message: 'Failed to update assignment', error: error.message });
  }
};

exports.updateTicketStatus = async (req, res) => {
  const { id } = req.params;
  const { status, title, description, priority, assignedTo } = req.body || {};

  const hasEditableFields = [status, title, description, priority, assignedTo].some((value) => value !== undefined);

  if (!hasEditableFields) {
    return res.status(400).json({ message: 'At least one ticket field is required' });
  }

  try {
    const columns = await getTableColumns('tickets');
    const statusColumn = getStatusColumn(columns);
    const priorityColumn = columns.includes('priority') ? 'priority' : null;
    const titleColumn = columns.includes('title') ? 'title' : columns.includes('subject') ? 'subject' : null;
    const descriptionColumn = columns.includes('description') ? 'description' : null;
    const assignedColumn = columns.includes('assigned_to') ? 'assigned_to' : columns.includes('agent_id') ? 'agent_id' : null;

    if (!statusColumn) {
      return res.status(400).json({ message: 'Ticket status not supported' });
    }

    // Get current ticket
    const currentTicket = await db.query(`SELECT * FROM tickets WHERE id = $1`, [id]);
    if (currentTicket.rows.length === 0) {
      return res.status(404).json({ message: 'Ticket not found' });
    }

    const currentRow = currentTicket.rows[0];
    const currentStatus = normalizeTicketInput(currentRow[statusColumn]);
    const nextStatus = status !== undefined ? normalizeTicketInput(status) : currentStatus;

    // Rule: Can only move to 'Closed' if current status is 'Resolved'
    if (nextStatus === 'closed' && currentStatus !== 'resolved') {
      return res.status(400).json({ message: 'Ticket can only be closed if its status is Resolved' });
    }

    const updates = [];
    const values = [];

    if (title !== undefined && titleColumn) {
      values.push(title.trim());
      updates.push(`${titleColumn} = $${values.length}`);
    }

    if (description !== undefined && descriptionColumn) {
      values.push(description.trim());
      updates.push(`${descriptionColumn} = $${values.length}`);
    }

    if (priority !== undefined && priorityColumn) {
      values.push(normalizeTicketInput(priority));
      updates.push(`${priorityColumn} = $${values.length}`);
    }

    if (status !== undefined) {
      values.push(nextStatus);
      updates.push(`${statusColumn} = $${values.length}`);
    }

    if (assignedTo !== undefined && assignedColumn) {
      values.push(assignedTo || null);
      updates.push(`${assignedColumn} = $${values.length}`);
    }

    if (updates.length === 0) {
      return res.status(400).json({ message: 'No editable ticket fields found for this table' });
    }

    values.push(id);

    const result = await db.query(
      `UPDATE tickets SET ${updates.join(', ')} WHERE id = $${values.length} RETURNING *`,
      values,
    );

    return res.json({ message: 'Ticket status updated', ticket: result.rows[0] });
  } catch (error) {
    console.error('Update status error:', error.message);
    return res.status(500).json({ message: 'Failed to update status', error: error.message });
  }
};

exports.deleteTicket = async (req, res) => {
  const { id } = req.params;

  try {
    const result = await db.query('DELETE FROM tickets WHERE id = $1 RETURNING id', [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Ticket not found' });
    }

    return res.json({ message: 'Ticket deleted successfully', ticketId: result.rows[0].id });
  } catch (error) {
    console.error('Delete ticket error:', error.message);
    return res.status(500).json({ message: 'Failed to delete ticket', error: error.message });
  }
};
