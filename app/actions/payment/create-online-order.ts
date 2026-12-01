"use server";


import crypto from "crypto";

import { createClient } from "@/lib/supabase/server";

import { getCart } from "@/app/actions/cart/cart";

import { createPaymentSession } from "./create-payment-session";





interface CreateOnlineOrderInput {

  paymentMethod:
    "ONLINE";

  name:
    string;

  phone:
    string;

  address:
    string;

  divisionId:
    string;

  districtId:
    string;

  areaId:
    string;

}






export async function createOnlineOrder(
  customer: CreateOnlineOrderInput
) {


  const supabase =
    await createClient();






  /*
  -------------------------
  0. Get User
  -------------------------
  */


  const {

    data:{
      user
    },

    error:userError

  } =
  await supabase.auth.getUser();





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
  -------------------------
  1. Get Cart
  -------------------------
  */


  const cart =
    await getCart();





  if(
    cart.items.length === 0
  ){

    throw new Error(
      "Cart is empty"
    );

  }









  /*
  -------------------------
  2. Calculate Total
  -------------------------
  */


  const shipping =
    60;


  const subtotal =
    cart.total;


  const total =
    subtotal + shipping;









  /*
  -------------------------
  3. Create Order
  -------------------------
  */


  const {

    data:order,

    error:orderError

  } =

  await supabase
  .from("orders")
  .insert({

    user_id:
      user.id,


    order_number:
      `ORD-${Date.now()}-${Math.floor(Math.random()*1000)}`,


    subtotal,


    shipping_cost:
      shipping,


    total,


    payment_method:
      "ONLINE",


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
      customer.address,


  })

  .select()

  .single();







  if(
    orderError ||
    !order
  ){

    throw new Error(
      orderError?.message ??
      "Order creation failed"
    );

  }









  /*
  -------------------------
  4. Create Order Items
  -------------------------
  */


  const orderItems =

  cart.items.map(
    (item)=>({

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
        item.quantity,


    })
  );






  const {

    error:itemError

  } =

  await supabase
  .from("order_items")
  .insert(
    orderItems
  );







  if(itemError){

    throw new Error(
      itemError.message
    );

  }









  /*
  -------------------------
  5. Create Payment
  -------------------------
  */


  const transactionId =

    `SSL-${crypto.randomUUID()}`;







  const {

    error:paymentError

  } =

  await supabase
  .from("payments")
  .insert({

    order_id:
      order.id,


    gateway:
      "SSLCommerz",


    transaction_id:
      transactionId,


    payment_method:
      "ONLINE",


    amount:
      total,


    status:
      "pending",


  });







  if(paymentError){

    throw new Error(
      paymentError.message
    );

  }









  /*
  -------------------------
  6. Create SSL Session
  -------------------------
  */


  const session =

    await createPaymentSession(
      order.id
    );









  if(
    !session ||
    session.status !== "SUCCESS" ||
    !session.GatewayPageURL
  ){

    throw new Error(
      "SSLCommerz session failed"
    );

  }









  /*
  -------------------------
  7. Return Data
  -------------------------
  */


  return {


    success:true,


    orderId:
      order.id,


    gatewayUrl:
      session.GatewayPageURL,


  };


}