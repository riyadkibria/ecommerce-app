"use server";

import { createClient } from "@/lib/supabase/server";

export async function getPendingShipments() {

  const supabase =
    await createClient();



  const {

    data,

    error,

  } =
  await supabase

    .from("shipments")

    .select(`
      id,
      courier,
      tracking_id,
      shipping_status,
      created_at,

      orders(
        order_number,
        customer_name,
        customer_phone,
        total
      )
    `)

    .in(
      "shipping_status",
      [
        "pending",
        "booked"
      ]
    )

    .order(
      "created_at",
      {
        ascending:false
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