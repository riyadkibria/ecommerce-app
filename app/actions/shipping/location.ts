"use server";


import { createClient } from "@/lib/supabase/server";




export async function getDivisions(){


  const supabase =
  await createClient();



  const {
    data,
    error
  } =
  await supabase
  .from("divisions")
  .select(
    "id,name"
  )
  .order(
    "name"
  );



  if(error){

    console.log(
      "DIVISION ERROR:",
      error
    );


    throw new Error(
      error.message
    );

  }



  console.log(
    "DIVISIONS:",
    data
  );



  return data ?? [];

}







export async function getDistricts(
  divisionId:string
){


  const supabase =
  await createClient();



  const {
    data,
    error
  }
  =
  await supabase
  .from("districts")
  .select(
    "id,name"
  )
  .eq(
    "division_id",
    divisionId
  )
  .order(
    "name"
  );



  if(error){

    console.log(
      "DISTRICT ERROR:",
      error
    );


    throw new Error(
      error.message
    );

  }



  return data ?? [];

}








export async function getAreas(
  districtId:string
){


  const supabase =
  await createClient();



  const {
    data,
    error
  }
  =
  await supabase
  .from("areas")
  .select(
    "id,name,redx_area_id,post_code"
  )
  .eq(
    "district_id",
    districtId
  )
  .order(
    "name"
  );



  if(error){

    console.log(
      "AREA ERROR:",
      error
    );


    throw new Error(
      error.message
    );

  }



  return data ?? [];

}