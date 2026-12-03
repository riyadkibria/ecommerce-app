"use server";

import crypto from "crypto";

import { createClient } from "@/lib/supabase/server";

import { getCart } from "@/app/actions/cart/cart";

import { createRedXParcel } from "@/app/actions/redx/create-Parcel";

interface CreateOrderInput {
  paymentMethod: "COD";

  name: string;

  phone: string;

  address: string;

  divisionId: string;

  districtId: string;

  areaId: string;
}

export async function createCODOrder(
  customer: CreateOrderInput
) {
  const supabase =
    await createClient();

  /*
  -------------------------
  0. Get User
  -------------------------
  */

  const {
    data: { user },
    error: userError,
  } =
    await supabase.auth.getUser();

  if (userError) {
    throw new Error(
      userError.message
    );
  }

  if (!user) {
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

  if (cart.items.length === 0) {
    throw new Error(
      "Cart is empty"
    );
  }

  /*
  -------------------------
  2. Calculate Total
  -------------------------
  */

  const shipping = 60;

  const subtotal = cart.total;

  const total =
    subtotal + shipping;

  /*
  -------------------------
  3. Create Order
  -------------------------
  */

  const {
    data: order,
    error: orderError,
  } =
    await supabase
      .from("orders")
      .insert({
        user_id: user.id,

        order_number:
          `ORD-${Date.now()}-${Math.floor(
            Math.random() * 1000
          )}`,

        subtotal,

        shipping_cost:
          shipping,

        total,

        payment_method:
          "COD",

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

  if (
    orderError ||
    !order
  ) {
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
      (item) => ({
        order_id: order.id,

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
    error: itemError,
  } =
    await supabase
      .from("order_items")
      .insert(orderItems);

  if (itemError) {
    throw new Error(
      itemError.message
    );
  }

  /*
  -------------------------
  5. Create Payment
  -------------------------
  */

  const {
    error: paymentError,
  } =
    await supabase
      .from("payments")
      .insert({
        order_id:
          order.id,

        gateway:
          "COD",

        transaction_id:
          `COD-${crypto.randomUUID()}`,

        payment_method:
          "COD",

        amount:
          total,

        status:
          "pending",
      });

  if (paymentError) {
    throw new Error(
      paymentError.message
    );
  }

  /*
  -------------------------
  6. Create Shipment
  -------------------------
  */

  const {
    data: shipment,
    error: shipmentError,
  } =
    await supabase
      .from("shipments")
      .insert({
        order_id:
          order.id,

        courier:
          "RedX",

        shipping_status:
          "pending",
      })
      .select()
      .single();

  if (
    shipmentError ||
    !shipment
  ) {
    throw new Error(
      shipmentError?.message ??
        "Shipment creation failed"
    );
  }

  /*
  -------------------------
  7. Create RedX Parcel
  -------------------------
  */

  try {

    const {
      data: area,
      error: areaError,
    } =
      await supabase
        .from("areas")
        .select(
          "name,redx_area_id"
        )
        .eq(
          "id",
          customer.areaId
        )
        .single();

    if (
      areaError ||
      !area
    ) {
      throw new Error(
        areaError?.message ??
          "Area not found"
      );
    }

    if (
      !area.redx_area_id
    ) {
      throw new Error(
        "RedX Area ID missing"
      );
    }

    await createRedXParcel({

      shipmentId:
        shipment.id,

      orderId:
        order.id,

      invoice:
        order.order_number,

      customerName:
        customer.name,

      customerPhone:
        customer.phone,

      customerAddress:
        customer.address,

      deliveryArea:
        area.name,

      deliveryAreaId:
        Number(
          area.redx_area_id
        ),

      cashCollectionAmount:
        total,

      parcelWeight:
        1,

      value:
        total,

    });

  }
  catch (error) {

    console.error(
      "REDX ERROR",
      error
    );

  }

  /*
  -------------------------
  8. Clear Cart
  -------------------------
  */

  await supabase
    .from("cart_items")
    .delete()
    .eq(
      "cart_id",
      cart.id
    );

  /*
  -------------------------
  9. Return
  -------------------------
  */

  return {

    success: true,

    orderId:
      order.id,

  };

}