import express from 'express';
import { login, register , getAllUsers,refreshTokenHandler } from '../controlls/usercontroll';
import {forgotPassword , resetPassword } from '../controlls/password';

const router = express.Router();

router.post('/register', register);
router.post('/login', login);
router.get('/all', getAllUsers);
router.post('/refresh-token', refreshTokenHandler);


/////////forrrrrrrrrrrrget password
router.post("/forgot-password", forgotPassword);
router.post("/reset-password/:token", resetPassword);
export default router;
