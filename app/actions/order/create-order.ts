"use server";

import crypto from "crypto";
import { createClient } from "@/lib/supabase/server";
import { getCart } from "@/app/actions/cart/cart";

interface CreateOrderInput {
  paymentMethod: "COD";
  name: string;
  phone: string;
  address: string;
  divisionId: string;
  districtId: string;
  areaId: string;
}

export async function createCODOrder(customer: CreateOrderInput) {
  const supabase = await createClient();

  /*
  -------------------------
  0. Get User
  -------------------------
  */
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError) {
    throw new Error(userError.message);
  }

  if (!user) {
    throw new Error("Please login first");
  }

  /*
  -------------------------
  1. Get Cart
  -------------------------
  */
  const cart = await getCart();

  if (cart.items.length === 0) {
    throw new Error("Cart is empty");
  }

  /*
  -------------------------
  2. Calculate Total
  -------------------------
  */
  const shipping = 60;
  const subtotal = cart.total;
  const total = subtotal + shipping;

  /*
  -------------------------
  3. Create Order
  -------------------------
  */
  const { data: order, error: orderError } = await supabase
    .from("orders")
    .insert({
      user_id: user.id,
      order_number: `ORD-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      subtotal,
      shipping_cost: shipping,
      total,
      payment_method: "COD",
      payment_status: "pending",
      order_status: "pending",
      customer_name: customer.name,
      customer_phone: customer.phone,
      division_id: customer.divisionId,
      district_id: customer.districtId,
      area_id: customer.areaId,
      address: customer.address,
    })
    .select()
    .single();

  if (orderError || !order) {
    throw new Error(orderError?.message ?? "Order creation failed");
  }

  /*
  -------------------------
  4. Create Order Items
  -------------------------
  */
  const orderItems = cart.items.map((item) => ({
    order_id: order.id,
    product_id: item.product.id,
    quantity: item.quantity,
    unit_price: item.unit_price,
    total_price: item.unit_price * item.quantity,
  }));

  const { error: itemError } = await supabase
    .from("order_items")
    .insert(orderItems);

  if (itemError) {
    throw new Error(itemError.message);
  }

  /*
  -------------------------
  5. Create Payment
  -------------------------
  */
  const { error: paymentError } = await supabase.from("payments").insert({
    order_id: order.id,
    gateway: "COD",
    transaction_id: `COD-${crypto.randomUUID()}`,
    payment_method: "COD",
    amount: total,
    status: "pending",
  });

  if (paymentError) {
    throw new Error(paymentError.message);
  }

  /*
  -------------------------
  6. Create Shipment
  -------------------------
  */
  const { data: shipment, error: shipmentError } = await supabase
    .from("shipments")
    .insert({
      order_id: order.id,
      courier: "RedX",
      shipping_status: "pending",
    })
    .select()
    .single();

  if (shipmentError || !shipment) {
    throw new Error(shipmentError?.message ?? "Shipment creation failed");
  }

  /*
  -------------------------
  7. RedX Booking
  -------------------------
  */
  try {
    const { data: rawArea, error: areaError } = await supabase
      .from("areas")
      .select("name,redx_area_id")
      .eq("id", customer.areaId)
      .single();

    const area = rawArea as {
      name: string;
      redx_area_id: number | string | null;
    } | null;

    if (areaError || !area?.redx_area_id) {
      console.log("REDX AREA ERROR", areaError);
    } else {
      const payload = {
        customer_name: customer.name,
        customer_phone: customer.phone,
        customer_address: customer.address,
        delivery_area: area.name,
        delivery_area_id: area.redx_area_id,
        cash_collection_amount: total,
        value: total,
        parcel_weight: 1000,
        merchant_invoice_id: order.order_number,
      };

      console.log("REDX PAYLOAD", payload);

      const response = await fetch(`${process.env.REDX_BASE_URL}/parcel`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "API-ACCESS-TOKEN": `Bearer ${process.env.REDX_TOKEN}`,
        },
        body: JSON.stringify(payload),
      });

      const redx = await response.json();

      console.log("REDX RESPONSE", redx);

      if (response.ok && redx.tracking_id) {
        await supabase
          .from("shipments")
          .update({
            tracking_id: String(redx.tracking_id),
            redx_order_id: String(redx.tracking_id),
            shipping_status: "booked",
          })
          .eq("id", shipment.id);
      }
    }
  } catch (error) {
    console.error("REDX ERROR", error);
  }

  /*
  -------------------------
  8. Clear Cart
  -------------------------
  */
  const { error: cartError } = await supabase
    .from("cart_items")
    .delete()
    .eq("cart_id", cart.id);

  if (cartError) {
    console.log("CART CLEAR ERROR", cartError);
  }

  /*
  -------------------------
  9. Return
  -------------------------
  */
  return {
    success: true,
    orderId: order.id,
  };
}