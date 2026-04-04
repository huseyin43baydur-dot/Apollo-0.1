const bcrypt = require('bcryptjs');
const UserModel = require('../models/User');
const { generateToken } = require('../middleware/auth');

const SALT_ROUNDS = 12;

const AuthController = {
  register: async (req, res) => {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email and password are required' });
    }

    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters' });
    }

    const atIndex = email.indexOf('@');
    const dotIndex = email.lastIndexOf('.');
    if (atIndex < 1 || dotIndex <= atIndex + 1 || dotIndex >= email.length - 1) {
      return res.status(400).json({ message: 'Invalid email address' });
    }

    try {
      const existing = await UserModel.findByEmail(email);
      if (existing) {
        return res.status(409).json({ message: 'Email already registered' });
      }

      const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);
      const user = await UserModel.create({ name, email, password: hashedPassword });
      const token = generateToken({ id: user.id, email: user.email });

      return res.status(201).json({ user, token });
    } catch (error) {
      console.error('Register error:', error);
      return res.status(500).json({ message: 'Registration failed' });
    }
  },

  login: async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    try {
      const user = await UserModel.findByEmail(email);
      if (!user) {
        return res.status(401).json({ message: 'Invalid credentials' });
      }

      const isValid = await bcrypt.compare(password, user.password);
      if (!isValid) {
        return res.status(401).json({ message: 'Invalid credentials' });
      }

      const { password: _, ...safeUser } = user;
      const token = generateToken({ id: safeUser.id, email: safeUser.email });

      return res.json({ user: safeUser, token });
    } catch (error) {
      console.error('Login error:', error);
      return res.status(500).json({ message: 'Login failed' });
    }
  },

  getProfile: async (req, res) => {
    try {
      const user = await UserModel.findById(req.user.id);
      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }
      return res.json({ user });
    } catch (error) {
      console.error('Get profile error:', error);
      return res.status(500).json({ message: 'Failed to get profile' });
    }
  },
};

module.exports = AuthController;
