import { Router } from 'express';
import { body, param } from 'express-validator';
import {
    createService,
    getServices,
    getServiceById,
    updateService,
    deleteService
} from '../controllers/serviceController.js';
import validate from '../middlewares/validateMiddleware.js';
import { protect, authorize } from '../middlewares/authMiddleware.js';

const router = Router();

export const validateServiceId = [
    param('id').isMongoId().withMessage('Service id must be a valid MongoDB id')
];

export const validateService = [
    body('name').trim().notEmpty().withMessage('Service name is required'),
    body('price').isFloat({ min: 0 }).withMessage('Price must be zero or greater')
];

export const validateServiceUpdate = [
    body('name').optional({ values: 'falsy' }).trim().notEmpty().withMessage('Service name cannot be empty'),
    body('price').optional({ values: 'falsy' }).isFloat({ min: 0 }).withMessage('Price must be zero or greater')
];

router.get('/', getServices);
router.get('/:id', validateServiceId, validate, getServiceById);
router.post('/', protect, authorize(['admin']), validateService, validate, createService);
router.patch('/:id', protect, authorize(['admin']), validateServiceId, validateServiceUpdate, validate, updateService);
router.delete('/:id', protect, authorize(['admin']), validateServiceId, validate, deleteService);

export default router;