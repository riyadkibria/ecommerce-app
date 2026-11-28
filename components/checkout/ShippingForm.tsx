"use client";


import {
  useState
} from "react";


import {
  getDistricts,
  getAreas
} from "@/app/actions/shipping/location";





interface Division {

  id:string;

  name:string;

}



interface District {

  id:string;

  name:string;

}



interface Area {

  id:string;

  name:string;

  redx_area_id:number | null;

  post_code:string | null;

}





interface ShippingFormProps {

  divisions: Division[];

}





export default function ShippingForm({

  divisions

}:ShippingFormProps) {



  const [delivery,setDelivery] =
  useState("standard");



  const [districts,setDistricts] =
  useState<District[]>([]);



  const [areas,setAreas] =
  useState<Area[]>([]);



  const [selectedDivision,setSelectedDivision] =
  useState("");



  const [selectedDistrict,setSelectedDistrict] =
  useState("");



  const [selectedArea,setSelectedArea] =
  useState("");





  async function handleDivisionChange(
    divisionId:string
  ){


    setSelectedDivision(
      divisionId
    );


    setSelectedDistrict("");

    setSelectedArea("");

    setDistricts([]);

    setAreas([]);




    const data =
    await getDistricts(
      divisionId
    );



    setDistricts(
      data
    );


  }








  async function handleDistrictChange(
    districtId:string
  ){


    setSelectedDistrict(
      districtId
    );


    setSelectedArea("");

    setAreas([]);




    const data =
    await getAreas(
      districtId
    );



    setAreas(
      data
    );


  }






  const selectedAreaData =
  areas.find(
    area =>
    area.id === selectedArea
  );






  return (

    <div className="space-y-6">



      {/* DEBUG */}

      <div className="
        rounded-lg
        bg-gray-100
        p-3
        text-sm
      ">

        Available Divisions:

        {" "}

        {divisions.length}


      </div>







      {/* Customer Information */}


      <div>


        <h3 className="
          mb-4
          text-lg
          font-semibold
        ">
          Customer Information
        </h3>



        <div className="
          grid
          gap-4
          md:grid-cols-2
        ">


          <input
            type="text"
            placeholder="Full Name"
            className="
              rounded-lg
              border
              px-4
              py-3
            "
          />



          <input
            type="tel"
            placeholder="Phone Number"
            className="
              rounded-lg
              border
              px-4
              py-3
            "
          />


        </div>


      </div>








      {/* Shipping Address */}


      <div>


        <h3 className="
          mb-4
          text-lg
          font-semibold
        ">
          Shipping Address
        </h3>





        <div className="space-y-4">





          {/* Division */}


          <select

            value={selectedDivision}

            onChange={
              e =>
              handleDivisionChange(
                e.target.value
              )
            }

            className="
              w-full
              rounded-lg
              border
              px-4
              py-3
            "

          >


            <option value="">
              Select Division
            </option>



            {
              divisions.map(
                division => (

                  <option

                    key={
                      division.id
                    }

                    value={
                      division.id
                    }

                  >

                    {division.name}

                  </option>

                )
              )
            }



          </select>









          {/* District */}



          <select

            value={selectedDistrict}

            onChange={
              e =>
              handleDistrictChange(
                e.target.value
              )
            }

            disabled={
              !selectedDivision
            }

            className="
              w-full
              rounded-lg
              border
              px-4
              py-3
            "

          >


            <option value="">
              Select District
            </option>



            {
              districts.map(
                district => (

                  <option

                    key={
                      district.id
                    }

                    value={
                      district.id
                    }

                  >

                    {district.name}

                  </option>


                )
              )
            }



          </select>









          {/* Area */}



          <select


            value={selectedArea}


            onChange={
              e =>
              setSelectedArea(
                e.target.value
              )
            }



            disabled={
              !selectedDistrict
            }



            className="
              w-full
              rounded-lg
              border
              px-4
              py-3
            "


          >



            <option value="">
              Select Area
            </option>





            {
              areas.map(
                area => (


                  <option

                    key={
                      area.id
                    }

                    value={
                      area.id
                    }

                  >

                    {area.name}

                  </option>


                )
              )
            }





          </select>





          {
            selectedAreaData && (

              <div className="
                rounded-lg
                bg-gray-100
                p-3
                text-sm
              ">

                RedX Area ID:

                {" "}

                {
                  selectedAreaData.redx_area_id
                }


              </div>

            )
          }








          <textarea

            placeholder="Full Address"

            rows={4}

            className="
              w-full
              rounded-lg
              border
              px-4
              py-3
            "

          />



        </div>


      </div>









      {/* Delivery Method */}



      <div>



        <h3 className="
          mb-4
          text-lg
          font-semibold
        ">
          Delivery Method
        </h3>





        <div className="
          space-y-3
        ">





          <label className="
            flex
            cursor-pointer
            items-center
            gap-3
            rounded-lg
            border
            p-4
          ">



            <input

              type="radio"

              value="standard"

              checked={
                delivery==="standard"
              }

              onChange={
                e =>
                setDelivery(
                  e.target.value
                )
              }

            />



            <span>

              Standard Delivery

              <br/>

              <small className="text-gray-500">

                3-5 days

              </small>


            </span>


          </label>








          <label className="
            flex
            cursor-pointer
            items-center
            gap-3
            rounded-lg
            border
            p-4
          ">



            <input

              type="radio"

              value="express"

              checked={
                delivery==="express"
              }

              onChange={
                e =>
                setDelivery(
                  e.target.value
                )
              }

            />



            <span>

              Express Delivery

              <br/>

              <small className="text-gray-500">

                1-2 days

              </small>


            </span>


          </label>





        </div>



      </div>








      <button

        type="button"

        className="
          w-full
          rounded-lg
          bg-black
          py-3
          font-medium
          text-white
        "

      >

        Continue To Payment


      </button>





    </div>

  );

}