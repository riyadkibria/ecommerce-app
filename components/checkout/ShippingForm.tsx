"use client";


interface Division {
  id: string;
  name: string;
}


interface District {
  id: string;
  name: string;
}


interface Area {
  id: string;
  name: string;
  redx_area_id: number | null;
  post_code: string | null;
}


type PaymentMethod =
  | "COD"
  | "ONLINE";



interface ShippingFormProps {


  divisions: Division[];

  districts: District[];

  areas: Area[];



  selectedDivision: string;

  selectedDistrict: string;

  selectedArea: string;



  paymentMethod: PaymentMethod;



  buttonLabel: string;




  name: string;

  phone: string;

  address: string;




  onNameChange: (value:string)=>void;

  onPhoneChange: (value:string)=>void;

  onAddressChange: (value:string)=>void;




  onDivisionChange: (value:string)=>void;

  onDistrictChange: (value:string)=>void;

  onAreaChange: (value:string)=>void;




  onPaymentMethodChange:
  (method:PaymentMethod)=>void;



  onSubmitOrder: ()=>void;



  loading:boolean;

}





export default function ShippingForm({

  divisions,

  districts,

  areas,


  selectedDivision,

  selectedDistrict,

  selectedArea,


  paymentMethod,


  buttonLabel,



  name,

  phone,

  address,



  onNameChange,

  onPhoneChange,

  onAddressChange,



  onDivisionChange,

  onDistrictChange,

  onAreaChange,



  onPaymentMethodChange,


  onSubmitOrder,


  loading,


}:ShippingFormProps){



  const selectedAreaData =
  areas.find(
    (area)=>
    area.id === selectedArea
  );




  return (

    <div className="space-y-6">





      <div className="rounded-lg bg-gray-100 p-3 text-sm">

        Available Divisions:
        {" "}
        {divisions.length}

      </div>








      {/* Customer Information */}



      <div>


        <h3 className="mb-4 text-lg font-semibold">

          Customer Information

        </h3>





        <div className="grid gap-4 md:grid-cols-2">



          <input

            type="text"

            value={name}

            onChange={(e)=>
              onNameChange(
                e.target.value
              )
            }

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


            value={phone}


            onChange={(e)=>
              onPhoneChange(
                e.target.value
              )
            }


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



        <h3 className="mb-4 text-lg font-semibold">

          Shipping Address

        </h3>





        <div className="space-y-4">






          <select


            value={selectedDivision}


            onChange={(e)=>

              onDivisionChange(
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
                (division)=>(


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









          <select


            value={selectedDistrict}


            disabled={!selectedDivision}



            onChange={(e)=>

              onDistrictChange(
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

              Select District

            </option>





            {
              districts.map(
                (district)=>(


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









          <select


            value={selectedArea}


            disabled={!selectedDistrict}



            onChange={(e)=>

              onAreaChange(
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

              Select Area

            </option>





            {
              areas.map(
                (area)=>(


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


              <div className="rounded-lg bg-gray-100 p-3 text-sm">


                RedX Area ID:

                {" "}

                {
                  selectedAreaData.redx_area_id
                }


              </div>


            )
          }









          <textarea


            value={address}



            onChange={(e)=>

              onAddressChange(
                e.target.value
              )

            }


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









      {/* Payment Method */}



      <div>



        <h3 className="mb-4 text-lg font-semibold">

          Payment Method

        </h3>





        <div className="space-y-3">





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


              name="payment"


              checked={
                paymentMethod==="COD"
              }


              onChange={()=>

                onPaymentMethodChange(
                  "COD"
                )

              }


            />



            <span>

              Cash On Delivery (COD)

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


              name="payment"


              checked={
                paymentMethod==="ONLINE"
              }


              onChange={()=>

                onPaymentMethodChange(
                  "ONLINE"
                )

              }


            />



            <span>

              Pay Online

            </span>



          </label>





        </div>



      </div>









      <button


        type="button"


        onClick={
          onSubmitOrder
        }



        disabled={
          loading
        }



        className="
          w-full
          rounded-lg
          bg-black
          py-3
          font-medium
          text-white
          disabled:opacity-50
        "


      >



        {
          loading

          ?

          "Processing..."

          :

          buttonLabel
        }



      </button>







    </div>

  );

}