"use server";

import { createClient }
from "@/lib/supabase/server";

export async function getMonthlyRevenue(){

  const supabase =
    await createClient();



  const {

    data,

    error,

  } =

  await supabase

    .from("orders")

    .select(`
      total,
      payment_status,
      created_at
    `)

    .eq(
      "payment_status",
      "paid"
    )

    .order(
      "created_at"
    );



  if(error){

    throw new Error(
      error.message
    );

  }



  const months = [

    "Jan",

    "Feb",

    "Mar",

    "Apr",

    "May",

    "Jun",

    "Jul",

    "Aug",

    "Sep",

    "Oct",

    "Nov",

    "Dec",

  ];



  const revenue =
    Array(12)
      .fill(0);



  data.forEach(

    (order)=>{

      const month =
        new Date(
          order.created_at
        ).getMonth();



      revenue[month] +=
        Number(
          order.total
        );

    }

  );



  return months.map(

    (
      month,
      index
    )=>(

      {

        month,

        revenue:
          revenue[index],

      }

    )

  );

}