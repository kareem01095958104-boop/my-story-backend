import mongoose from "mongoose";
const orderSchema = new mongoose.Schema({

user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User"
},

stripeSessionId:{
    type:String,
    unique:true
},

shippingAddress: {
fullName: String,
phone: String,
addressLine: String,
city: String,
state: String,
postalCode: String,
country: String,
},

items: [

{
product: {

type: mongoose.Schema.Types.ObjectId,
ref: "Product"

},

quantity:Number,
price:Number

}

],

totalPrice:Number,

status: {

type:String,
enum:["pending","paid", "shipped", "delivered", "cancelled"],
default:"pending"

},

paymentIntentId:String

},
{timestamps:true});

export default mongoose.model("Order", orderSchema);