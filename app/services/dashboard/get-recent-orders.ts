"use server";

import { createClient } from "@/lib/supabase/server";

export async function getRecentOrders() {

  const supabase =
    await createClient();



  const {
    data,
    error,
  } =
  await supabase

    .from("orders")

    .select(`
      id,
      order_number,
      customer_name,
      customer_phone,
      total,
      payment_status,
      order_status,
      created_at,

      payments(
        status
      ),

      shipments(
        shipping_status,
        tracking_id
      )
    `)

    .order(
      "created_at",
      {
        ascending:false,
      }
    )

    .limit(10);



  if(error){

    throw new Error(
      error.message
    );

  }



  return data ?? [];

}