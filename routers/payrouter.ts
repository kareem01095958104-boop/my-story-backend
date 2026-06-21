import express from 'express';
console.log('Loaded payrouter');
import {createCheckoutSession, testStripeKey } from '../controlls/payment/paycontroll';
import {stripeWebhook } from '../controlls/payment/webhok';
import { authMiddleware } from '../middleware/authmiddle';
const router = express.Router();

router.post('/checkout-session', authMiddleware, createCheckoutSession);
router.post(
"/webhook",
stripeWebhook
);

router.get('/test-key', testStripeKey);


export default router;