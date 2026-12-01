"use server";

import { createClient } from "@/lib/supabase/server";
import { getCart } from "@/app/actions/cart/cart";


interface CreateOrderInput {

  paymentMethod:
    "COD" | "ONLINE";

  name:string;

  phone:string;

  address:string;

  divisionId:string;

  districtId:string;

  areaId:string;

}





export async function createCODOrder(
  customer:CreateOrderInput
){

const supabase =
await createClient();






/*
  0. Get logged in user
*/


const {
 data:{user},
 error:userError

}=await supabase.auth.getUser();



if(userError){

 throw new Error(
  userError.message
 );

}



if(!user){

 throw new Error(
  "Please login first"
 );

}








/*
  1. Get cart
*/


const cart =
await getCart();



if(cart.items.length===0){

 throw new Error(
  "Cart is empty"
 );

}







/*
  2. Calculate total
*/


const shipping = 60;


const subtotal =
cart.total;


const total =
subtotal + shipping;








/*
  3. Create Order
*/


const {

data:order,

error:orderError

}=await supabase
.from("orders")
.insert({

 user_id:
 user.id,


 order_number:
 `ORD-${Date.now()}`,


 subtotal,


 shipping_cost:
 shipping,


 total,


 payment_method:
 customer.paymentMethod,


 payment_status:
 "pending",


 order_status:
 "pending",


 customer_name:
 customer.name,


 customer_phone:
 customer.phone,


 division_id:
 customer.divisionId,


 district_id:
 customer.districtId,


 area_id:
 customer.areaId,


 address:
 customer.address


})
.select()
.single();






if(orderError || !order){

 console.log(
  "ORDER ERROR:",
  orderError
 );


 throw new Error(
  orderError?.message ??
  "Order failed"
 );

}








/*
  4. Create order items
*/


const orderItems =
cart.items.map(item=>({

 order_id:
 order.id,


 product_id:
 item.product.id,


 quantity:
 item.quantity,


 unit_price:
 item.unit_price,


 total_price:
 item.unit_price *
 item.quantity


}));







const {
 error:itemError

}=await supabase
.from("order_items")
.insert(orderItems);






if(itemError){

 throw new Error(
  itemError.message
 );

}








/*
  5. Create payment
*/


const {

error:paymentError

}=await supabase
.from("payments")
.insert({

 order_id:
 order.id,


 gateway:
 customer.paymentMethod==="COD"
 ?
 "COD"
 :
 "SSLCommerz",


 payment_method:
 customer.paymentMethod,


 amount:
 total,


 status:
 "pending"


});






if(paymentError){

 throw new Error(
  paymentError.message
 );

}








/*
  6. Create shipment
*/


const {

data:shipment,

error:shipmentError

}=await supabase
.from("shipments")
.insert({

 order_id:
 order.id,


 courier:
 "RedX",


 shipping_status:
 "pending"


})
.select()
.single();






if(shipmentError || !shipment){

 throw new Error(
  shipmentError?.message ??
  "Shipment failed"
 );

}









/*
  7. RedX booking
*/


try{


const {

data:area,

error:areaError

}=await supabase
.from("areas")
.select(
 "name,redx_area_id"
)
.eq(
 "id",
 customer.areaId
)
.single();






if(
 areaError ||
 !area?.redx_area_id
){

 console.log(
  "REDX AREA ERROR:",
  areaError
 );

}

else{


const payload={


 customer_name:
 customer.name,


 customer_phone:
 customer.phone,


 customer_address:
 customer.address,


 delivery_area:
 area.name,


 delivery_area_id:
 area.redx_area_id,


 cash_collection_amount:
 customer.paymentMethod==="COD"
 ?
 total
 :
 0,


 value:
 total,


 parcel_weight:
 1000,


 merchant_invoice_id:
 order.order_number


};






console.log(
 "REDX PAYLOAD:",
 payload
);







const response =
await fetch(

`${process.env.REDX_BASE_URL}/parcel`,

{

method:"POST",


headers:{


"Content-Type":
"application/json",


"API-ACCESS-TOKEN":
`Bearer ${process.env.REDX_TOKEN}`


},


body:
JSON.stringify(payload)

}

);







const redx =
await response.json();







console.log(
 "REDX STATUS:",
 response.status
);


console.log(
 "REDX RESPONSE:",
 redx
 );







if(
 response.ok &&
 redx.tracking_id
){


const {
 data:updateData,
 error:updateError

}=await supabase
.from("shipments")
.update({

 tracking_id:
 String(
  redx.tracking_id
 ),


 redx_order_id:
 String(
  redx.tracking_id
 ),


 shipping_status:
 "booked"


})
.eq(
 "id",
 shipment.id
)
.select();






console.log(
 "SHIPMENT UPDATED:",
 updateData
);



console.log(
 "SHIPMENT UPDATE ERROR:",
 updateError
);



}



}



}

catch(error){

console.error(
 "REDX ERROR:",
 error
 );

}









/*
  8. Clear cart after successful order
*/


const {

error:cartError

}=await supabase
.from("cart_items")
.delete()
.eq(
 "cart_id",
 cart.id
 );





if(cartError){

console.log(
 "CART CLEAR ERROR:",
 cartError
 );

}









/*
  9. Return
*/


return {


 success:true,


 orderId:
 order.id


};


}