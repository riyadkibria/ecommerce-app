import { NextRequest, NextResponse } from "next/server";

import { createClient } from "@/lib/supabase/server";
import { validateSSLPayment } from "@/lib/sslcommerz";

export async function GET() {
  return NextResponse.json({
    message: "SSL Success Route Working",
  });
}

export async function POST(
  request: NextRequest
) {
  try {
    /*
    =========================
    1. Read Callback Data
    =========================
    */

    const formData =
      await request.formData();

    const valId =
      formData.get("val_id")?.toString();

    const tranId =
      formData.get("tran_id")?.toString();

    if (!valId || !tranId) {
      throw new Error(
        "Missing val_id or tran_id."
      );
    }

    /*
    =========================
    2. Validate Payment
    =========================
    */

    const validation =
      await validateSSLPayment(valId);

    if (
      validation.status !== "VALID" &&
      validation.status !== "VALIDATED"
    ) {
      throw new Error(
        "Payment validation failed."
      );
    }

    /*
    =========================
    3. Supabase
    =========================
    */

    const supabase =
      await createClient();

    /*
    =========================
    4. Find Payment
    =========================
    */

    const {
      data: payment,
      error: paymentError,
    } = await supabase
      .from("payments")
      .select("*")
      .eq(
        "transaction_id",
        tranId
      )
      .single();

    if (paymentError || !payment) {
      throw new Error(
        "Payment not found."
      );
    }

    /*
    =========================
    5. Prevent Duplicate
    =========================
    */

    if (payment.status === "paid") {
      return NextResponse.redirect(
        new URL(
          "/payment/success",
          request.url
        )
      );
    }

    /*
    =========================
    6. Update Payment
    =========================
    */

    const {
      error: updatePaymentError,
    } = await supabase
      .from("payments")
      .update({
        status: "paid",

        validation_id:
          valId,

        currency:
          validation.currency,

        gateway_response:
          validation,

        paid_at:
          new Date()
            .toISOString(),

        updated_at:
          new Date()
            .toISOString(),
      })
      .eq(
        "id",
        payment.id
      );

    if (updatePaymentError) {
      throw updatePaymentError;
    }

    /*
    =========================
    7. Update Order
    =========================
    */

    const {
      error: orderError,
    } = await supabase
      .from("orders")
      .update({
        payment_status:
          "paid",

        order_status:
          "confirmed",

        updated_at:
          new Date()
            .toISOString(),
      })
      .eq(
        "id",
        payment.order_id
      );

    if (orderError) {
      throw orderError;
    }

    /*
    =========================
    8. Redirect
    =========================
    */

    return NextResponse.redirect(
      new URL(
        "/payment/success",
        request.url
      ),
      303
    );
  } catch (error) {
    console.error(
      "SSL SUCCESS ERROR",
      error
    );

    return NextResponse.redirect(
      new URL(
        "/payment/fail",
        request.url
      ),
      303
    );
  }
}