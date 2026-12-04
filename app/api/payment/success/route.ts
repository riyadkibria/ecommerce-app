import { NextRequest, NextResponse } from "next/server";

import { createClient } from "@/lib/supabase/server";

import { validateSSLPayment } from "@/lib/sslcommerz";

import { createRedXParcel } 
from "@/app/actions/redx/create-Parcel";




export async function GET() {

  return NextResponse.json({

    message:
      "SSL Success Route Working",

  });

}





export async function POST(
  request: NextRequest
) {


  try {


    /*
    =========================
    1. Read SSL Callback
    =========================
    */

    const formData =
      await request.formData();



    const valId =
      formData
      .get("val_id")
      ?.toString();



    const tranId =
      formData
      .get("tran_id")
      ?.toString();




    if(
      !valId ||
      !tranId
    ){

      throw new Error(
        "Missing val_id or tran_id"
      );

    }






    /*
    =========================
    2. Validate Payment
    =========================
    */

    const validation =
      await validateSSLPayment(
        valId
      );



    if(
      validation.status !== "VALID" &&
      validation.status !== "VALIDATED"
    ){

      throw new Error(
        "Payment validation failed"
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

      data:payment,

      error:paymentError

    } =
    await supabase

    .from("payments")

    .select("*")

    .eq(
      "transaction_id",
      tranId
    )

    .single();





    if(
      paymentError ||
      !payment
    ){

      throw new Error(
        "Payment not found"
      );

    }







    /*
    =========================
    5. Prevent Duplicate
    =========================
    */


    if(
      payment.status === "paid"
    ){

      return NextResponse.redirect(

        new URL(

          `/payment/success?order=${payment.order_id}`,

          request.url

        ),

        303

      );

    }







    /*
    =========================
    6. Update Payment
    =========================
    */


    const {

      error:updatePaymentError

    } =

    await supabase

    .from("payments")

    .update({

      status:
        "paid",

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




    if(updatePaymentError){

      throw updatePaymentError;

    }







    /*
    =========================
    7. Update Order
    =========================
    */


    const {

      data:order,

      error:orderError

    } =

    await supabase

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
    )

    .select()

    .single();





    if(
      orderError ||
      !order
    ){

      throw orderError ??
      new Error(
        "Order update failed"
      );

    }








    /*
    =========================
    8. Create Shipment
    =========================
    */


    const {

      data:shipment,

      error:shipmentError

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





    if(
      shipmentError ||
      !shipment
    ){

      throw shipmentError ??
      new Error(
        "Shipment creation failed"
      );

    }








    /*
    =========================
    9. Create RedX Parcel
    =========================
    */


    const {

      data:area,

      error:areaError

    } =

    await supabase

    .from("areas")

    .select(
      "name,redx_area_id"
    )

    .eq(
      "id",
      order.area_id
    )

    .single();





    if(
      areaError ||
      !area?.redx_area_id
    ){

      throw new Error(
        "RedX area not found"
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
        order.customer_name,

      customerPhone:
        order.customer_phone,

      customerAddress:
        order.address,

      deliveryArea:
        area.name,

      deliveryAreaId:
        Number(
          area.redx_area_id
        ),

      cashCollectionAmount:
        order.total,

      parcelWeight:
        1,

      value:
        order.total,

    });









    /*
    =========================
    10. Clear User Cart
    =========================
    */


    const {

      data:cart,

      error:cartError

    } =

    await supabase

    .from("carts")

    .select("id")

    .eq(
      "user_id",
      order.user_id
    )

    .eq(
      "status",
      "active"
    )

    .single();





    if(cartError){

      console.error(
        "CART FIND ERROR",
        cartError
      );

    }





    if(cart){


      const {

        error:clearError

      } =

      await supabase

      .from("cart_items")

      .delete()

      .eq(
        "cart_id",
        cart.id
      );




      if(clearError){

        throw clearError;

      }

    }









    /*
    =========================
    11. Redirect
    =========================
    */


    return NextResponse.redirect(

      new URL(

        `/payment/success?order=${order.id}`,

        request.url

      ),

      303

    );






  }

  catch(error){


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