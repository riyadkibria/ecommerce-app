import { createClient } from "@/lib/supabase/server";

export async function getOrderSummary(
  orderId: string
) {
  const supabase = await createClient();

  const {
    data,
    error,
  } = await supabase
    .from("orders")
    .select(`
      *,

      order_items(
        id,
        quantity,
        unit_price,
        total_price,

        products(
          id,
          name,
          thumbnail
        )
      ),

      payments(
        id,
        gateway,
        transaction_id,
        payment_method,
        amount,
        status,
        validation_id,
        paid_at
      ),

      shipments(
        id,
        order_id,
        courier,
        tracking_id,
        redx_parcel_id,
        shipping_status,
        shipped_at,
        delivered_at,
        created_at
      )
    `)
    .eq("id", orderId)
    .single();

  if (error) {
    console.error("ORDER SUMMARY ERROR:", error);
    throw new Error(error.message);
  }

  console.log("========== ORDER SUMMARY ==========");
  console.log(JSON.stringify(data, null, 2));
  console.log("===================================");

  return {
    ...data,

    // order_items is a one-to-many relation (Array)
    items: data.order_items ?? [],

    // shipments is a one-to-one relation (Object)
    shipment: data.shipments ?? null,

    // payments is currently returned as an Array
    payment: data.payments?.[0] ?? null,
  };
}