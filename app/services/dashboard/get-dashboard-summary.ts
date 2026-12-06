"use server";

import { createClient } from "@/lib/supabase/server";

export async function getDashboardSummary() {

  const supabase =
    await createClient();



  /*
  -------------------------
  Orders
  -------------------------
  */

  const {

    count: totalOrders

  } =
  await supabase

    .from("orders")

    .select(
      "*",
      {
        count: "exact",
        head: true,
      }
    );



  const {

    count: pendingOrders

  } =
  await supabase

    .from("orders")

    .select(
      "*",
      {
        count: "exact",
        head: true,
      }
    )

    .eq(
      "order_status",
      "pending"
    );



  const {

    count: confirmedOrders

  } =
  await supabase

    .from("orders")

    .select(
      "*",
      {
        count: "exact",
        head: true,
      }
    )

    .eq(
      "order_status",
      "confirmed"
    );



  /*
  -------------------------
  Revenue
  -------------------------
  */

  const {

    data: revenueRows

  } =
  await supabase

    .from("orders")

    .select(
      "total"
    )

    .eq(
      "payment_status",
      "paid"
    );



  const totalRevenue =

    revenueRows?.reduce(

      (
        sum,
        row
      ) =>

        sum +

        Number(
          row.total
        ),

      0

    ) ?? 0;



  /*
  -------------------------
  Payments
  -------------------------
  */

  const {

    count: paidPayments

  } =
  await supabase

    .from("payments")

    .select(
      "*",
      {
        count: "exact",
        head: true,
      }
    )

    .eq(
      "status",
      "paid"
    );



  const {

    count: pendingPayments

  } =
  await supabase

    .from("payments")

    .select(
      "*",
      {
        count: "exact",
        head: true,
      }
    )

    .eq(
      "status",
      "pending"
    );



  /*
  -------------------------
  Products
  -------------------------
  */

  const {

    count: totalProducts

  } =
  await supabase

    .from("products")

    .select(
      "*",
      {
        count: "exact",
        head: true,
      }
    );



  const {

    count: lowStockProducts

  } =
  await supabase

    .from("products")

    .select(
      "*",
      {
        count: "exact",
        head: true,
      }
    )

    .lt(
      "stock",
      10
    );



  const {

    count: outOfStock

  } =
  await supabase

    .from("products")

    .select(
      "*",
      {
        count: "exact",
        head: true,
      }
    )

    .eq(
      "stock",
      0
    );



  /*
  -------------------------
  Customers
  -------------------------
  */

  const {

    count: customers

  } =
  await supabase

    .from("profiles")

    .select(
      "*",
      {
        count: "exact",
        head: true,
      }
    );



  /*
  -------------------------
  Shipments
  -------------------------
  */

  const {

    count: totalShipments

  } =
  await supabase

    .from("shipments")

    .select(
      "*",
      {
        count: "exact",
        head: true,
      }
    );



  const {

    count: pendingShipments

  } =
  await supabase

    .from("shipments")

    .select(
      "*",
      {
        count: "exact",
        head: true,
      }
    )

    .eq(
      "shipping_status",
      "pending"
    );



  const {

    count: bookedShipments

  } =
  await supabase

    .from("shipments")

    .select(
      "*",
      {
        count: "exact",
        head: true,
      }
    )

    .eq(
      "shipping_status",
      "booked"
    );



  return {

    revenue: {

      totalRevenue,

    },



    orders: {

      totalOrders,

      pendingOrders,

      confirmedOrders,

    },



    payments: {

      paidPayments,

      pendingPayments,

    },



    products: {

      totalProducts,

      lowStockProducts,

      outOfStock,

    },



    customers: {

      customers,

    },



    shipments: {

      totalShipments,

      pendingShipments,

      bookedShipments,

    },

  };

}