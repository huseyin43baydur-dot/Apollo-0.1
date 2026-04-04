const UserModel = require('../models/User');

const UserController = {
  getUser: async (req, res) => {
    const { userId } = req.params;
    const requesterId = req.user.id;

    if (userId !== requesterId) {
      return res.status(403).json({ message: 'Access denied' });
    }

    try {
      const user = await UserModel.findById(userId);
      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }
      return res.json({ user });
    } catch (error) {
      console.error('Get user error:', error);
      return res.status(500).json({ message: 'Failed to get user' });
    }
  },

  updateProfile: async (req, res) => {
    const { name } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({ message: 'Name is required' });
    }

    try {
      const user = await UserModel.update(req.user.id, { name: name.trim() });
      return res.json({ user });
    } catch (error) {
      console.error('Update profile error:', error);
      return res.status(500).json({ message: 'Failed to update profile' });
    }
  },

  updateAvatar: async (req, res) => {
    const { avatar } = req.body;

    if (!avatar || !avatar.id) {
      return res.status(400).json({ message: 'Valid avatar is required' });
    }

    try {
      const user = await UserModel.update(req.user.id, { avatar });
      return res.json({ user });
    } catch (error) {
      console.error('Update avatar error:', error);
      return res.status(500).json({ message: 'Failed to update avatar' });
    }
  },

  updateAge: async (req, res) => {
    const { age } = req.body;

    if (age === undefined || age === null) {
      return res.status(400).json({ message: 'Age is required' });
    }

    const ageNum = parseInt(age, 10);
    if (isNaN(ageNum) || ageNum < 4 || ageNum > 120) {
      return res.status(400).json({ message: 'Age must be between 4 and 120' });
    }

    try {
      const user = await UserModel.update(req.user.id, { age: ageNum });
      return res.json({ user });
    } catch (error) {
      console.error('Update age error:', error);
      return res.status(500).json({ message: 'Failed to update age' });
    }
  },
};

module.exports = UserController;
