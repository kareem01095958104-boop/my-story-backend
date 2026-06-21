import type { AsyncController } from '../services/express';
import cart from '../models/cartmodel';

//////////add to cart////////////////////
export const addtocart: AsyncController = async (req, res) => {
     try {
        const { userId, productId, quantity, price } = req.body;
        if (!userId || !productId || !quantity) {
          return res.status(400).json({ message: 'All fields are required' });
        }
        const findCart = await cart.findOne({ user: userId });
        if (findCart) {
          const itemIndex = findCart.cartItems.findIndex(item => item.product.toString() === productId);
            if (itemIndex > -1) {
                findCart.cartItems[itemIndex].quantity += quantity;
                findCart.cartItems[itemIndex].price = price;
            } else {
                findCart.cartItems.push({ product: productId, quantity, price });
            }
            await findCart.save();
            return res.status(200).json({ message: 'Cart updated successfully' });
        } else {
          const newCart = new cart({ user: userId, cartItems: [{ product: productId, quantity, price }] });
          await newCart.save();
          return res.status(201).json({ message: 'Cart created successfully' });
        }
        } catch (error) {
            console.error('Error adding to cart:', error);
            return res.status(500).json({ message: 'Error adding to cart' });
        }
};

//////////add to cart////////////////////




//////////get cart items////////////////////
export const getcartitems: AsyncController = async (req, res) => {
    try {
        const { userId } = req.params;
        if (!userId) {
          return res.status(400).json({ message: 'User ID is required' });
        }
        const findCart = await cart.findOne({ user: userId }).populate('cartItems.product');
        if (findCart) {
          return res.status(200).json(findCart.cartItems);
        }
        return res.status(404).json({ message: 'Cart not found' });
        } catch (error) {
            console.error('Error fetching cart items:', error);
            return res.status(500).json({ message: 'Error fetching cart items' });
        }
};

//////////get cart items////////////////////








///////////////delete from cart////////////////////
export const deletefromcart: AsyncController = async (req, res) => {
    try {
        const { userId, productId } = req.body;
        if (!userId || !productId) {
          return res.status(400).json({ message: 'All fields are required' });
        }
        const findCart = await cart.findOne({ user: userId });
        if (findCart) {
          const itemIndex = findCart.cartItems.findIndex(item => item.product.toString() === productId);
            if (itemIndex > -1) {
                findCart.cartItems.splice(itemIndex, 1);
                await findCart.save();
                return res.status(200).json({ message: 'Product removed from cart' });
            }
            return res.status(404).json({ message: 'Product not found in cart' });
        }
        return res.status(404).json({ message: 'Cart not found' });
        } catch (error) {
            console.error('Error deleting from cart:', error);
            return res.status(500).json({ message: 'Error deleting from cart' });
        } 
};

///////////////delete from cart////////////////////
  

      
