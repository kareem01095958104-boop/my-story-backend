import Stripe from 'stripe';

import Order from '../../models/ordermodel';
import mongoose from 'mongoose';

import type { AsyncController } from '../../services/express';


// Create Stripe client lazily inside handlers to avoid startup crash when key is missing


export const createCheckoutSession: AsyncController =
async (req: any, res) => {



  	// support either STRIPE_SECRET_KEY or STRIPE_API_KEY env names
  	const stripeKey = process.env.STRIPE_SECRET_KEY || process.env.STRIPE_API_KEY;

  	if (!stripeKey) {
  return res.status(500).json({
    message: "Missing STRIPE_SECRET_KEY"
  });
  }

  	const stripe = new Stripe(stripeKey);


try {


const { items , shippingAddress } = req.body;


if (!items?.length) {

return res.status(400).json({

message:'Cart is empty'

});

}


// حساب إجمالي السعر

// const totalPrice = items.reduce(

// (acc:any,item:any)=>

// acc + item.price * item.quantity,

// 0

// );


// validate product ids
for (const item of items) {
  if (!mongoose.Types.ObjectId.isValid(item.productId)) {
    return res.status(400).json({ message: `Invalid productId: ${item.productId}` });
  }
}

// إنشاء أوردر
// const order = await Order.create({
//   user: req.user.id,
//   items: items.map((item: any) => ({
//     product: item.productId,
//     quantity: item.quantity,
//     price: item.price,
//   })),
//   totalPrice,
//   status: 'pending',
//   shippingAddress,
// });



// تجهيز بيانات Stripe

const line_items = items.map(

(item:any)=>({

price_data:{

currency:"usd",

product_data:{

name:item.title

},

unit_amount: Math.round(Number(item.price) * 100)

},

quantity:item.quantity

})

);


// إنشاء جلسة الدفع

const session =
await stripe.checkout.sessions.create({

payment_method_types:["card"],

line_items,

mode:"payment",

success_url:
"http://localhost:3000/success",

cancel_url:
"http://localhost:3000/cancel",


metadata:{

userId:req.user.id,

items:
JSON.stringify(items),

shippingAddress:
JSON.stringify(shippingAddress)

}

});


return res.status(200).json({

url:session.url


});


} catch(error:any){

return res.status(500).json({

message:error.message

});

}

};

export const testStripeKey: AsyncController = async (_req, res) => {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) {
    return res.status(500).json({ message: 'Missing STRIPE_SECRET_KEY' });
  }

  const stripe = new Stripe(key);

  try {
    // simple request to validate key
    const bal = await stripe.balance.retrieve();
    return res.status(200).json({ ok: true, balance: bal });
  } catch (err: any) {
    return res.status(400).json({ message: err.message });
  }
};