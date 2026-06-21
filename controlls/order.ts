import mongoose from 'mongoose';
import Order from "../models/ordermodel";
import type { AsyncController } from "../services/express";

export const createOrder: AsyncController = async (req, res, next) => {
	try {
		const { items, shippingAddress } = req.body;

		const userId = (req as any).user._id; // لازم middleware auth

		if (!Array.isArray(items) || items.length === 0) {
			return res.status(400).json({ message: 'Items must be a non-empty array' });
		}

		// validate items
		for (const item of items) {
			if (!item.product || !mongoose.isValidObjectId(item.product)) {
				return res.status(400).json({ message: 'Each item must have a valid product id' });
			}

			if (item.quantity == null || Number(item.quantity) <= 0) {
				return res.status(400).json({ message: 'Each item must have a valid quantity > 0' });
			}

			if (item.price == null || Number(item.price) < 0) {
				return res.status(400).json({ message: 'Each item must have a valid price >= 0' });
			}
		}

		const totalPrice = items.reduce(
			(acc: number, item: any) => acc + Number(item.price) * Number(item.quantity),
			0
		);

		const order = await Order.create({
			user: userId,
			items,
			shippingAddress,
			totalPrice,
			status: 'pending',
		});

		res.status(201).json(order);
	} catch (err) {
		return next(err);
	}
};







export const getMyOrders: AsyncController = async (req, res, next) => {
	try {
		const userId = (req as any).user._id;

		const orders = await Order.find({ user: userId }).sort({ createdAt: -1 });

		res.json(orders);
	} catch (err) {
		return next(err);
	}
};






export const getMyOrderById: AsyncController = async (req, res, next) => {
	try {
		if (!mongoose.isValidObjectId(req.params.id)) {
			return res.status(400).json({ message: 'Invalid order id' });
		}

		const order = await Order.findOne({ _id: req.params.id, user: (req as any).user._id });

		if (!order) {
			return res.status(404).json({ message: 'Order not found' });
		}

		res.json(order);
	} catch (err) {
		return next(err);
	}
};





export const updateMyOrder: AsyncController = async (req, res, next) => {
	try {
		if (!mongoose.isValidObjectId(req.params.id)) {
			return res.status(400).json({ message: 'Invalid order id' });
		}

		const order = await Order.findOne({ _id: req.params.id, user: (req as any).user._id });

		if (!order) {
			return res.status(404).json({ message: 'Order not found' });
		}

		// ممنوع تعديل لو مدفوع أو متشحن
		if (order.status !== 'pending') {
			return res.status(400).json({ message: 'Cannot update order after payment/shipping' });
		}

		if (req.body.items) {
			if (!Array.isArray(req.body.items) || req.body.items.length === 0) {
				return res.status(400).json({ message: 'Items must be a non-empty array' });
			}

			for (const item of req.body.items) {
				if (!item.product || !mongoose.isValidObjectId(item.product)) {
					return res.status(400).json({ message: 'Each item must have a valid product id' });
				}
				if (item.quantity == null || Number(item.quantity) <= 0) {
					return res.status(400).json({ message: 'Each item must have a valid quantity > 0' });
				}
				if (item.price == null || Number(item.price) < 0) {
					return res.status(400).json({ message: 'Each item must have a valid price >= 0' });
				}
			}

			order.items = req.body.items;
		}

		order.shippingAddress = req.body.shippingAddress || order.shippingAddress;

		order.totalPrice = order.items.reduce((acc: number, item: any) => acc + Number(item.price) * Number(item.quantity), 0);

		await order.save();

		res.json(order);
	} catch (err) {
		return next(err);
	}
};




export const deleteMyOrder: AsyncController = async (req, res, next) => {
	try {
		if (!mongoose.isValidObjectId(req.params.id)) {
			return res.status(400).json({ message: 'Invalid order id' });
		}

		const order = await Order.findOne({ _id: req.params.id, user: (req as any).user._id });

		if (!order) {
			return res.status(404).json({ message: 'Order not found' });
		}

		if (order.status !== 'pending') {
			return res.status(400).json({ message: 'Cannot delete paid or processed order' });
		}

		await order.deleteOne();

		res.json({ message: 'Order deleted' });
	} catch (err) {
		return next(err);
	}
};







export const getAllOrders: AsyncController = async (req, res, next) => {
	try {
		const orders = await Order.find().populate('user', 'username email role').sort({ createdAt: -1 });

		res.json(orders);
	} catch (err) {
		return next(err);
	}
};





export const getOrderByIdAdmin: AsyncController = async (req, res, next) => {
	try {
		if (!mongoose.isValidObjectId(req.params.id)) {
			return res.status(400).json({ message: 'Invalid order id' });
		}

		const order = await Order.findById(req.params.id).populate('user', 'username email role');

		if (!order) {
			return res.status(404).json({ message: 'Order not found' });
		}

		res.json(order);
	} catch (err) {
		return next(err);
	}
};





export const updateOrderStatus: AsyncController = async (req, res, next) => {
	try {
		const { status } = req.body;

		const allowed = ['pending', 'paid', 'shipped', 'delivered', 'cancelled'];
		if (!allowed.includes(status)) {
			return res.status(400).json({ message: 'Invalid status' });
		}

		if (!mongoose.isValidObjectId(req.params.id)) {
			return res.status(400).json({ message: 'Invalid order id' });
		}

		const order = await Order.findById(req.params.id);

		if (!order) {
			return res.status(404).json({ message: 'Order not found' });
		}

		order.status = status;

		await order.save();

		res.json(order);
	} catch (err) {
		return next(err);
	}
};



export const deleteOrderAdmin: AsyncController = async (req, res, next) => {
	try {
		if (!mongoose.isValidObjectId(req.params.id)) {
			return res.status(400).json({ message: 'Invalid order id' });
		}

		const order = await Order.findById(req.params.id);

		if (!order) {
			return res.status(404).json({ message: 'Order not found' });
		}

		await order.deleteOne();

		res.json({ message: 'Order deleted by admin' });
	} catch (err) {
		return next(err);
	}
};


