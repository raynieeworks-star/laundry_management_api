import { Router } from 'express';
import { body, param } from 'express-validator';
import {
    createCustomer,
    getCustomers,
    getCustomerById,
    updateCustomer,
    deleteCustomer
} from '../controllers/customerController.js';
import validate from '../middlewares/validateMiddleware.js';
import { protect, authorize } from '../middlewares/authMiddleware.js';

const router = Router();

export const validateCustomerId = [
    param('id').isMongoId().withMessage('Customer id must be a valid MongoDB id')
];

export const validateCustomer = [
    body('name').trim().notEmpty().withMessage('Name is required'),
    body('email').trim().isEmail().withMessage('Email must be a valid email address'),
    body('phone').optional({ values: 'falsy' }).trim()
];

export const validateCustomerUpdate = [
    body('name').optional({ values: 'falsy' }).trim().notEmpty().withMessage('Name cannot be empty'),
    body('email').optional({ values: 'falsy' }).trim().isEmail().withMessage('Email must be a valid email address'),
    body('phone').optional({ values: 'falsy' }).trim()
];

router.use(protect);
router.use(authorize(['admin', 'assistant']));

router.get('/', getCustomers);
router.post('/', validateCustomer, validate, createCustomer);
router.get('/:id', validateCustomerId, validate, getCustomerById);
router.patch('/:id', validateCustomerId, validateCustomerUpdate, validate, updateCustomer);
router.delete('/:id', validateCustomerId, validate, deleteCustomer);

export default router;