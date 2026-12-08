import { Router } from 'express';
import { body, param } from 'express-validator';
import {
    createOrder,
    getOrders,
    getOrderById,
    updateOrder,
    updateOrderStatus,
    deleteOrder
} from '../controllers/orderController.js';
import validate from '../middlewares/validateMiddleware.js';
import { protect, authorize } from '../middlewares/authMiddleware.js';

const router = Router();

export const validateOrderId = [
    param('id').isMongoId().withMessage('Order id must be a valid MongoDB id')
];

export const validateOrder = [
    body('customer').isMongoId().withMessage('Customer must be a valid MongoDB id'),
    body('services').isArray({ min: 1 }).withMessage('Services must contain at least one item')
];

export const validateOrderUpdate = [
    body('customer').optional({ values: 'falsy' }).isMongoId().withMessage('Customer must be a valid MongoDB id'),
    body('services').optional({ values: 'falsy' }).isArray({ min: 1 }).withMessage('Services must contain at least one item')
];

router.use(protect);

router.get('/', getOrders);
router.post('/', validateOrder, validate, createOrder);
router.get('/:id', validateOrderId, validate, getOrderById);
router.patch('/:id', validateOrderId, validateOrderUpdate, validate, updateOrder);
router.patch(
    '/:id/status',
    validateOrderId,
    body('status')
        .isIn(['pending', 'washing', 'drying', 'ready', 'completed', 'cancelled'])
        .withMessage('Status is invalid'),
    validate,
    authorize(['admin', 'assistant']),
    updateOrderStatus
);
router.delete('/:id', validateOrderId, validate, authorize(['admin']), deleteOrder);

export default router;