import express from 'express';
import { register, login, logout, getProfile } from '../controllers/authController.js';
import { registerValidation, loginValidation } from '../utils/validation.js';
import { handleValidationErrors } from '../middleware/validation.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

router.post('/register', registerValidation, handleValidationErrors, register);
router.post('/login', loginValidation, handleValidationErrors, login);
router.post('/logout', logout);
router.get('/profile', authenticate, getProfile);

export default router;