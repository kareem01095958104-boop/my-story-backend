import express from 'express';
import {addproduct ,deleteproduct,getproduct ,updateproduct} from '../controlls/productconroll';
import { authMiddleware } from '../middleware/authmiddle';
import { adminOnly } from '../middleware/adminmiddle';

const router = express.Router();

router.post('/add', authMiddleware, adminOnly, addproduct);
router.delete('/delete/:id', authMiddleware, adminOnly, deleteproduct);
router.get('/getproduct', authMiddleware, getproduct);
router.put('/updateproduct/:id', authMiddleware, adminOnly, updateproduct);

export default router;