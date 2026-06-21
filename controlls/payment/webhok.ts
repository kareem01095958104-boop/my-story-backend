import Stripe from "stripe";
import Order from "../../models/ordermodel";

export const stripeWebhook = async (
  req:any,
  res:any
) => {

console.log("🔥 WEBHOOK HIT");
console.log("BODY:", req.body);
console.log("IS BUFFER:", Buffer.isBuffer(req.body));

const stripeKey =
process.env.STRIPE_SECRET_KEY ||
process.env.STRIPE_API_KEY;

if (!stripeKey) {
  throw new Error(
    "Missing STRIPE_SECRET_KEY"
  );
}



const stripe = new Stripe(stripeKey);



const sig =
req.headers["stripe-signature"];

let event;

try{

event =
stripe.webhooks.constructEvent(

req.body,

sig as string,

process.env
.STRIPE_WEBHOOK_SECRET as string

);

}
catch(err:any){

return res.status(400).send(

`Webhook Error:
${err.message}`

);

}

try{

if(
event.type ===
"checkout.session.completed"
){

const session =
event.data.object as any;


if(
session.payment_status
!== "paid"
){
 
return res.status(400).json({

message:
"Payment not completed"

});

}


const existingOrder =
await Order.findOne({

stripeSessionId:
session.id

});


if(existingOrder){

return res.json({

received:true

});

}


const items =
JSON.parse(

session.metadata.items

);


const shippingAddress =
JSON.parse(

session.metadata
.shippingAddress

);

console.log(
"Order created"
);
await Order.create({

stripeSessionId:
session.id,

user:
session.metadata.userId,

items:
items.map(
(item:any)=>({

product:
item.productId,

quantity:
item.quantity,

price:
item.price

})
),

shippingAddress,

totalPrice:
session.amount_total /100,

status:"paid"

});

}

return res.json({

received:true

});

}
catch(error:any){

return res.status(500).json({

message:
error.message

});

}

};