import { Router } from 'express';
import { body, param } from 'express-validator';
import {
    createPayment,
    getPayments,
    getPaymentById,
    updatePaymentStatus
} from '../controllers/paymentController.js';
import validate from '../middlewares/validateMiddleware.js';
import { protect, authorize } from '../middlewares/authMiddleware.js';

const router = Router();

router.use(protect);

router.get('/', getPayments);
router.post(
    '/',
    body('order').isMongoId().withMessage('Order must be a valid MongoDB id'),
    body('amount').isFloat({ gt: 0 }).withMessage('Amount must be greater than zero'),
    body('method').isIn(['cash', 'card', 'bank_transfer', 'mobile_money'])
        .withMessage('Payment method is invalid'),
    validate,
    createPayment
);
router.get(
    '/:id',
    param('id').isMongoId().withMessage('Payment id must be a valid MongoDB id'),
    validate,
    getPaymentById
);
router.patch(
    '/:id/status',
    param('id').isMongoId().withMessage('Payment id must be a valid MongoDB id'),
    body('status').isIn(['pending', 'paid', 'failed', 'refunded'])
        .withMessage('Payment status is invalid'),
    validate,
    authorize(['admin', 'assistant']),
    updatePaymentStatus
);

export default router;