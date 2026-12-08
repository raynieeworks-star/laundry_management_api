import { Router } from 'express';
import { body } from 'express-validator';
import { login } from '../controllers/assisstantController.js';
import validate from '../middlewares/validateMiddleware.js';

const router = Router();

export const validateLogin = [
    body('email')
        .trim()
        .notEmpty()
        .withMessage('Email is required')
        .bail()
        .isEmail()
        .withMessage('Email must be a valid email address'),
    body('password')
        .notEmpty()
        .withMessage('Password is required')
];

// Public: an assistant logs in and receives a JWT token.
router.post('/login', validateLogin, validate, login);

export default router;