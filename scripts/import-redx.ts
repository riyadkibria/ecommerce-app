import dotenv from "dotenv";
import path from "node:path";
import fs from "node:fs";
import { createClient } from "@supabase/supabase-js";




// =========================
// LOAD ENV
// =========================

dotenv.config({
  path: path.resolve(
    process.cwd(),
    ".env.local"
  ),
});





// =========================
// TYPES
// =========================


interface RedxArea {

  id: number;

  name: string;

  post_code: number | null;

  district_name: string;

  division_name: string;

  zone_id: number;

}





// =========================
// SUPABASE CLIENT
// =========================


if(!process.env.NEXT_PUBLIC_SUPABASE_URL){

  throw new Error(
    "NEXT_PUBLIC_SUPABASE_URL missing"
  );

}


if(!process.env.SUPABASE_SERVICE_ROLE_KEY){

  throw new Error(
    "SUPABASE_SERVICE_ROLE_KEY missing"
  );

}



const supabase =
createClient(

  process.env.NEXT_PUBLIC_SUPABASE_URL,

  process.env.SUPABASE_SERVICE_ROLE_KEY

);





// =========================
// LOAD JSON
// =========================


const jsonPath =
path.resolve(
  process.cwd(),
  "redx-data.json"
);



if(!fs.existsSync(jsonPath)){

  throw new Error(
    "redx-data.json not found"
  );

}



const json =
JSON.parse(
  fs.readFileSync(
    jsonPath,
    "utf-8"
  )
);



const areas =
json.areas as RedxArea[];



console.log(
  "Total RedX areas:",
  areas.length
);






// =========================
// MAIN IMPORT
// =========================


async function importRedx(){



// -------------------------
// DIVISIONS
// -------------------------


const divisionMap =
new Map<string,string>();


const divisionNames:string[] =
[
  ...new Set(

    areas.map(
      area =>
      area.division_name.trim()
    )

  )
];



console.log(
  "Unique divisions:",
  divisionNames.length
);





for(
  const name of divisionNames
){



  const {
    data:existing,
    error:findError
  }
  =
  await supabase
  .from("divisions")
  .select("id")
  .eq(
    "name",
    name
  )
  .maybeSingle();



  if(findError)
    throw findError;




  let divisionId:string;



  if(existing){


    divisionId =
    existing.id;



  }
  else{


    const {
      data,
      error
    }
    =
    await supabase
    .from("divisions")
    .insert({

      name

    })
    .select("id")
    .single();



    if(error)
      throw error;



    divisionId =
    data.id;


  }




  divisionMap.set(
    name,
    divisionId
  );


}




console.log(
  "Divisions completed"
);







// -------------------------
// DISTRICTS
// -------------------------


const districtMap =
new Map<string,string>();




for(
  const area of areas
){



  const divisionName =
  area.division_name.trim();



  const districtName =
  area.district_name.trim();




  const divisionId =
  divisionMap.get(
    divisionName
  );



  if(!divisionId){

    throw new Error(
      `Division missing: ${divisionName}`
    );

  }



  const key =
  `${districtName}-${divisionId}`;



  if(
    districtMap.has(key)
  )
  continue;





  const {
    data:existing,
    error:findError
  }
  =
  await supabase
  .from("districts")
  .select("id")
  .eq(
    "name",
    districtName
  )
  .eq(
    "division_id",
    divisionId
  )
  .maybeSingle();



  if(findError)
    throw findError;




  let districtId:string;




  if(existing){


    districtId =
    existing.id;


  }
  else{


    const {
      data,
      error
    }
    =
    await supabase
    .from("districts")
    .insert({

      name:
      districtName,

      division_id:
      divisionId

    })
    .select("id")
    .single();



    if(error)
      throw error;



    districtId =
    data.id;


  }




  districtMap.set(
    key,
    districtId
  );



}




console.log(
  "Districts completed"
);







// -------------------------
// AREAS
// -------------------------


let inserted = 0;



for(
  const area of areas
){



  const divisionName =
  area.division_name.trim();



  const districtName =
  area.district_name.trim();



  const divisionId =
  divisionMap.get(
    divisionName
  );



  if(!divisionId){

    throw new Error(
      `Division missing: ${divisionName}`
    );

  }




  const districtKey =
  `${districtName}-${divisionId}`;





  const districtId =
  districtMap.get(
    districtKey
  );




  if(!districtId){

    throw new Error(
      `District missing: ${districtName}`
    );

  }





  const {
    data:existing,
    error:checkError
  }
  =
  await supabase
  .from("areas")
  .select("id")
  .eq(
    "redx_area_id",
    area.id
  )
  .maybeSingle();



  if(checkError)
    throw checkError;



  if(existing){

    continue;

  }






  const {
    error
  }
  =
  await supabase
  .from("areas")
  .insert({

    name:
    area.name,

    post_code:
    area.post_code
    ?
    String(area.post_code)
    :
    null,

    district_id:
    districtId,

    redx_area_id:
    area.id,

    zone_id:
    area.zone_id

  });




  if(error)
    throw error;



  inserted++;



}




console.log(
  "Areas inserted:",
  inserted
);



console.log(
  "IMPORT COMPLETE ✅"
);



}






importRedx()
.catch(
  error => {

    console.error(
      "IMPORT FAILED ❌"
    );

    console.error(error);

    process.exit(1);

  }
);