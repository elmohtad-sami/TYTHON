const db = require('./config/db'); // T-akkad men l-path dyal db.js
const bcrypt = require('bcrypt');

const seedDatabase = async () => {
  try {
    console.log("🚀 Bdayna l-seeding...");

    // 1. N-mshou l-data l-9dima (b-tartib bach ma-y-kounch mouchkil d l-FK)
    await db.query('TRUNCATE ticket_comments, tickets, users RESTART IDENTITY CASCADE');

    // 2. Create Users (1 Admin + 2 Agents) [cite: 117]
    const hashedPass = await bcrypt.hash('password123', 10);
    
    const usersRes = await db.query(`
      INSERT INTO users (email, password, role) VALUES 
      ('admin@helpdesk.com', $1, 'admin'),
      ('agent1@helpdesk.com', $1, 'agent'),
      ('agent2@helpdesk.com', $1, 'agent')
      RETURNING id, email, role
    `, [hashedPass]);

    const admin = usersRes.rows.find(u => u.role === 'admin');
    const agents = usersRes.rows.filter(u => u.role === 'agent');

    console.log("✅ Users t-creyaw.");

    // 3. Create 10 Tickets (statuts différents) [cite: 118]
    // Status: open, in_progress, resolved, closed [cite: 58]
    // Priorities: low, medium, high [cite: 57]
    const ticketsData = [
      ['SSO Login Error', 'User cannot login via SSO', 'high', 'open', admin.id, agents[0].id],
      ['Invoice Export bug', 'Export button is missing', 'medium', 'in_progress', admin.id, agents[1].id],
      ['UI Alignment', 'Sidebar is overlapping', 'low', 'resolved', admin.id, agents[0].id],
      ['Slow Dashboard', 'Loading takes 10s', 'high', 'open', admin.id, agents[1].id],
      ['New Feature Request', 'Add Dark mode', 'low', 'open', admin.id, null],
      ['Password Reset', 'Customer locked out', 'medium', 'closed', admin.id, agents[0].id],
      ['API Timeout', '504 error on /tickets', 'high', 'in_progress', admin.id, agents[1].id],
      ['Email Notification', 'Not receiving alerts', 'medium', 'open', admin.id, null],
      ['Broken Image', 'Logo not showing', 'low', 'resolved', admin.id, agents[0].id],
      ['Mobile layout', 'Table overflow on mobile', 'medium', 'in_progress', admin.id, agents[1].id]
    ];

    const ticketIds = [];
    for (const t of ticketsData) {
      const res = await db.query(
        'INSERT INTO tickets (title, description, priority, status, created_by, assigned_to) VALUES ($1, $2, $3, $4, $5, $6) RETURNING id',
        t
      );
      ticketIds.push(res.rows[0].id);
    }
    console.log("✅ 10 Tickets t-creyaw.");

    // 4. Create 20 Commentaires [cite: 119]
    const commentsMessages = [
      "I am looking into this now.", "Please provide more logs.", "Fixed in the next release.",
      "Check the documentation.", "Waiting for user feedback.", "Escalated to dev team.",
      "Can we reproduce this?", "Try clearing cache.", "Is this still happening?",
      "Working as expected.", "Screenshot attached.", "Check the database logs.",
      "User notified.", "Testing on staging.", "Merged to main branch.",
      "Pending approval.", "Check the firewall settings.", "Closing this ticket.",
      "Re-opening due to new logs.", "Final verification done."
    ];

    for (let i = 0; i < 20; i++) {
      const randomTicketId = ticketIds[Math.floor(Math.random() * ticketIds.length)];
      const randomUserId = usersRes.rows[Math.floor(Math.random() * usersRes.rows.length)].id;
      
      await db.query(
        'INSERT INTO ticket_comments (ticket_id, author_id, message) VALUES ($1, $2, $3)',
        [randomTicketId, randomUserId, commentsMessages[i]]
      );
    }
    console.log("✅ 20 Commentaires t-creyaw.");

    console.log("🎯 Seeding kamel w nadi!");
    process.exit();
  } catch (err) {
    console.error("❌ Error Seeding:", err);
    process.exit(1);
  }
};

seedDatabase();