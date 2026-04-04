const express = require('express');
const router = express.Router();
const UserController = require('../controllers/userController');
const { authMiddleware } = require('../middleware/auth');

router.use(authMiddleware);

router.get('/:userId', UserController.getUser);
router.put('/profile', UserController.updateProfile);
router.put('/avatar', UserController.updateAvatar);
router.put('/age', UserController.updateAge);

module.exports = router;
