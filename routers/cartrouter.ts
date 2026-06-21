import express from 'express';
import { addtocart , getcartitems ,deletefromcart} from '../controlls/cartcontrol';
import { authMiddleware } from '../middleware/authmiddle';
const router = express.Router();





router.post('/addtocart', authMiddleware, addtocart);
router.get('/getcartitems/:userId', authMiddleware, getcartitems);
router.delete('/deletefromcart', authMiddleware, deletefromcart);





export default router;

