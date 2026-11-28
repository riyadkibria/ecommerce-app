export async function getRedxAreas(){

  const response =
    await fetch(
      `${process.env.REDX_BASE_URL}/areas`,
      {
        headers:{
          "API-ACCESS-TOKEN":
            `Bearer ${process.env.REDX_API_TOKEN}`
        }
      }
    );


  if(!response.ok){

    throw new Error(
      "RedX API failed"
    );

  }


  const data =
    await response.json();


  return data;

}