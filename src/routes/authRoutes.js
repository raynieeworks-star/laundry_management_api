import { Router } from 'express';
import { body } from 'express-validator';
import { login, register, getProfile, logout } from '../controllers/authController.js';
import validate from '../middlewares/validateMiddleware.js';
import { protect } from '../middlewares/authMiddleware.js';

const router = Router();

export const validateRegistration = [
    body('name').trim().notEmpty().withMessage('Name is required'),
    body('email').trim().isEmail().withMessage('Email must be a valid email address'),
    body('password')
        .isLength({ min: 6 })
        .withMessage('Password must be at least 6 characters')
];

export const validateLogin = [
    body('email').trim().isEmail().withMessage('Email must be a valid email address'),
    body('password').notEmpty().withMessage('Password is required')
];

router.post('/register', validateRegistration, validate, register);
router.post('/login', validateLogin, validate, login);
router.get('/profile', protect, getProfile);
router.post('/logout', protect, logout);

export default router;