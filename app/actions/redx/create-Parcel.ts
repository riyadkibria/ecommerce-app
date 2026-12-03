"use server";

import { createClient } from "@/lib/supabase/server";


interface CreateParcelInput {

  shipmentId: string;

  orderId: string;

  invoice: string;

  customerName: string;

  customerPhone: string;

  customerAddress: string;

  deliveryArea: string;

  deliveryAreaId: number;

  cashCollectionAmount: number;

  parcelWeight?: number;

  value: number;

}



export async function createRedXParcel(
  input: CreateParcelInput
) {


  const supabase =
    await createClient();




  const response =
    await fetch(
      `${process.env.REDX_BASE_URL}/parcel`,
      {

        method: "POST",

        headers: {

          "Content-Type":
            "application/json",

          "API-ACCESS-TOKEN":
            `Bearer ${process.env.REDX_TOKEN}`,

        },


        body: JSON.stringify({

          customer_name:
            input.customerName,


          customer_phone:
            input.customerPhone,


          customer_address:
            input.customerAddress,


          delivery_area:
            input.deliveryArea,


          delivery_area_id:
            input.deliveryAreaId,


          merchant_invoice_id:
            input.invoice,


          cash_collection_amount:
            input.cashCollectionAmount,


          parcel_weight:
            input.parcelWeight ?? 1,


          value:
            input.value,


          pickup_store_id:
            Number(
              process.env.REDX_PICKUP_STORE_ID
            ),


          parcel_details_json: [

            {

              name:
                "Order",

              category:
                "General",

              value:
                input.value,

            },

          ],


        }),

      }
    );





  const data =
    await response.json();




  console.log(
    "REDX RESPONSE",
    data
  );





  if (!response.ok) {

    throw new Error(
      JSON.stringify(data)
    );

  }







  /*
  =========================
  Extract RedX Data
  =========================
  */


  const trackingId =
    data.tracking_id ??
    data.tracking_number ??
    null;



  const parcelId =
    data.parcel_id ??
    data.id ??
    null;







  /*
  =========================
  Update Shipment
  =========================
  */


  const {
    error: updateError,

  } =
    await supabase
      .from("shipments")
      .update({

        shipping_status:
          "booked",


        tracking_id:
          trackingId
            ? String(trackingId)
            : null,


        redx_parcel_id:
          parcelId
            ? String(parcelId)
            : null,


        updated_at:
          new Date()
          .toISOString(),

      })
      .eq(
        "id",
        input.shipmentId
      );







  if (updateError) {

    console.error(
      "SHIPMENT UPDATE ERROR",
      updateError
    );


    throw new Error(
      updateError.message
    );

  }







  console.log(
    "SHIPMENT UPDATED",
    {

      trackingId,

      parcelId,

    }
  );







  return data;


}