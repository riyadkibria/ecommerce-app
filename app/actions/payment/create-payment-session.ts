"use server";

import { createClient } from "@/lib/supabase/server";
import { createSSLSession } from "@/lib/sslcommerz";

export async function createPaymentSession(
  orderId: string
) {
  const supabase = await createClient();


  /*
  -------------------------
  1. Get Order
  -------------------------
  */

  const {
    data: order,
    error: orderError,
  } = await supabase
    .from("orders")
    .select("*")
    .eq("id", orderId)
    .single();


  if (orderError || !order) {
    throw new Error(
      "Order not found."
    );
  }



  /*
  -------------------------
  2. Get Payment
  -------------------------
  */

  const {
    data: payment,
    error: paymentError,
  } = await supabase
    .from("payments")
    .select("*")
    .eq("order_id", orderId)
    .single();


  if (paymentError || !payment) {
    throw new Error(
      "Payment not found."
    );
  }



  /*
  -------------------------
  3. Get Area
  -------------------------
  */

  const {
    data: area,
    error: areaError,
  } = await supabase
    .from("areas")
    .select(
      "post_code"
    )
    .eq(
      "id",
      order.area_id
    )
    .single();



  if (areaError || !area) {
    throw new Error(
      "Area not found."
    );
  }



  /*
  -------------------------
  4. Get District
  -------------------------
  */

  const {
    data: district,
    error: districtError,
  } = await supabase
    .from("districts")
    .select(
      "name"
    )
    .eq(
      "id",
      order.district_id
    )
    .single();



  if (districtError || !district) {
    throw new Error(
      "District not found."
    );
  }



  /*
  -------------------------
  5. Prepare SSL Payload
  -------------------------
  */


  const sslPayload = {

    transactionId:
      payment.transaction_id,


    amount:
      Number(
        payment.amount
      ),


    customerName:
      order.customer_name,


    customerEmail:
      "customer@example.com",


    customerPhone:
      order.customer_phone,


    address:
      order.address,


    city:
      district.name,


    /*
      SSL requires ship_postcode.
      If your area table has no postcode,
      send a default value.
    */

    postcode:
      area.post_code ??
      "0000",

  };



  console.log(
    "SSL PAYLOAD:",
    sslPayload
  );



  /*
  -------------------------
  6. Create SSL Session
  -------------------------
  */


  const session =
    await createSSLSession(
      sslPayload
    );



  console.log(
    "SSL SESSION RESPONSE:",
    session
  );



  if (
    session.status !== "SUCCESS"
  ) {

    throw new Error(
      session.failedreason ??
      "Unable to create SSL Session."
    );

  }



  if (
    !session.GatewayPageURL
  ) {

    throw new Error(
      "SSL Gateway URL missing."
    );

  }



  /*
  -------------------------
  7. Return Session
  -------------------------
  */

  return session;

}