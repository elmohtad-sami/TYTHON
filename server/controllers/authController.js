const db = require('../config/db');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

function createAuthToken(user) {
  return jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '1d' });
}

function normalizeEmail(email) {
  return String(email || '').trim().toLowerCase();
}

function normalizeRole(role) {
  const value = String(role || 'agent').trim().toLowerCase();
  return value === 'admin' ? 'admin' : 'agent';
}

exports.login = async (req, res) => {
  const { email, password } = req.body || {};

  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password are required' });
  }

  try {
    const normalizedEmail = normalizeEmail(email);
    const userRes = await db.query('SELECT id, email, password, role FROM users WHERE email = $1', [normalizedEmail]);

    if (userRes.rows.length === 0) {
      return res.status(401).json({ message: 'Email ou mot de passe incorrect' });
    }

    const user = userRes.rows[0];

    if (!user.password) {
      return res.status(500).json({ message: 'User password is missing in database' });
    }

    // 2. Vérifier password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Email ou mot de passe incorrect' });
    }

    const token = createAuthToken(user);

    res.json({
      token,
      user: { id: user.id, email: user.email, role: user.role }
    });
  } catch (err) {
    console.error('Login error:', err.message, err.stack);
    res.status(500).json({
      message: err.message || 'Erreur serveur',
      error: process.env.NODE_ENV === 'development' ? String(err) : undefined,
    });
  }
};

exports.register = async (req, res) => {
  const { email, password, role } = req.body || {};

  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password are required' });
  }

  if (password.length < 6) {
    return res.status(400).json({ message: 'Password must be at least 6 characters' });
  }

  try {
    const normalizedEmail = normalizeEmail(email);
    const normalizedRole = normalizeRole(role);

    const existingUser = await db.query('SELECT id FROM users WHERE email = $1', [normalizedEmail]);

    if (existingUser.rows.length > 0) {
      return res.status(409).json({ message: 'An account with this email already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const insertedUser = await db.query(
      `INSERT INTO users (email, password, role)
       VALUES ($1, $2, $3)
       RETURNING id, email, role`,
      [normalizedEmail, hashedPassword, normalizedRole],
    );

    const user = insertedUser.rows[0];
    const token = createAuthToken(user);

    return res.status(201).json({
      message: 'Account created successfully',
      token,
      user,
    });
  } catch (err) {
    console.error('Register error:', err);
    return res.status(500).json({
      message: err.message || 'Erreur serveur',
      error: String(err),
    });
  }
};

exports.checkAuth = async (req, res) => {
  try {
    const userId = req.user.id;
    const userRes = await db.query('SELECT id, email, role FROM users WHERE id = $1', [userId]);

    if (userRes.rows.length === 0) {
      return res.status(404).json({ message: 'User not found' });
    }

    const user = userRes.rows[0];
    return res.json({ user });
  } catch (err) {
    console.error('CheckAuth error:', err.message);
    return res.status(500).json({ message: 'Failed to verify auth', error: err.message });
  }
};