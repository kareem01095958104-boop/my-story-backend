import express from 'express';
import {
	createOrder,
	getMyOrders,
	getMyOrderById,
	updateMyOrder,
	deleteMyOrder,
	getAllOrders,
	getOrderByIdAdmin,
	updateOrderStatus,
	deleteOrderAdmin,
} from '../controlls/order';
import { authMiddleware } from '../middleware/authmiddle';
import { adminOnly } from '../middleware/adminmiddle';

const router = express.Router();

// User routes
router.post('/create', authMiddleware, createOrder);
router.get('/my', authMiddleware, getMyOrders);
router.get('/my/:id', authMiddleware, getMyOrderById);
router.put('/my/:id', authMiddleware, updateMyOrder);
router.delete('/my/:id', authMiddleware, deleteMyOrder);

// Admin routes
router.get('/', authMiddleware, adminOnly, getAllOrders);
router.get('/:id', authMiddleware, adminOnly, getOrderByIdAdmin);
router.put('/:id/status', authMiddleware, adminOnly, updateOrderStatus);
router.delete('/:id', authMiddleware, adminOnly, deleteOrderAdmin);

export default router;
