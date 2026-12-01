import { NextRequest, NextResponse } from "next/server";

import { createClient } from "@/lib/supabase/server";


export async function POST(
  request: NextRequest
) {


  const supabase =
    await createClient();



  const formData =
    await request.formData();



  const tran_id =
    formData.get("tran_id") as string;


  const val_id =
    formData.get("val_id") as string;



  if(
    !tran_id ||
    !val_id
  ){

    return NextResponse.json(
      {
        error:"Invalid SSL data"
      },
      {
        status:400
      }
    );

  }





  /*
  -----------------------
  Find Payment
  -----------------------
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
    tran_id
  )

  .single();





  if(
    paymentError ||
    !payment
  ){

    return NextResponse.json(
      {
        error:"Payment not found"
      },
      {
        status:404
      }
    );

  }








  /*
  -----------------------
  Verify SSL
  -----------------------
  */


  const verifyResponse =
  await fetch(

`${process.env.SSLCOMMERZ_VALIDATION_URL}?val_id=${val_id}&store_id=${process.env.SSLC_STORE_ID}&store_passwd=${process.env.SSLC_STORE_PASSWORD}&format=json`

  );



  const verifyData =
    await verifyResponse.json();





  if(
    verifyData.status !== "VALID"
  ){

    await supabase
    .from("payments")
    .update({

      status:"failed",

      gateway_response:
        verifyData

    })
    .eq(
      "id",
      payment.id
    );


    return NextResponse.json({

      success:false

    });

  }









  /*
  -----------------------
  Update Payment
  -----------------------
  */


  await supabase

  .from("payments")

  .update({

    status:"paid",

    validation_id:
      val_id,

    gateway_response:
      verifyData,

    paid_at:
      new Date()
      .toISOString()

  })

  .eq(
    "id",
    payment.id
  );











  /*
  -----------------------
  Update Order
  -----------------------
  */


  await supabase

  .from("orders")

  .update({

    payment_status:
      "paid",

    order_status:
      "confirmed"

  })

  .eq(

    "id",

    payment.order_id

  );










  /*
  -----------------------
  Redirect user
  -----------------------
  */


  return NextResponse.redirect(

    `${process.env.NEXT_PUBLIC_APP_URL}/payment/success`

  );


}