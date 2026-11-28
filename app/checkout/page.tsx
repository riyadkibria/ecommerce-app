export const instant = false;


import { getCart } from "@/app/actions/cart/cart";

import ShippingForm from "@/components/checkout/ShippingForm";

import { getDivisions } from "@/app/actions/shipping/location";





export default async function CheckoutPage() {



  const cart =
  await getCart();





  if(cart.items.length === 0){


    return (

      <main className="
        mx-auto
        max-w-5xl
        px-6
        py-10
      ">

        <h1 className="
          text-3xl
          font-bold
        ">
          Checkout
        </h1>


        <div className="
          mt-8
          rounded-xl
          border
          p-10
          text-center
        ">

          <h2 className="
            text-xl
            font-semibold
          ">
            Your cart is empty
          </h2>


        </div>


      </main>

    );

  }







  /*
    Load RedX location hierarchy

    divisions
        |
        ↓
    districts
        |
        ↓
    areas

    from Supabase
  */


  const divisions =
  await getDivisions();




  if(!divisions.length){


    console.log(
      "No divisions found from Supabase"
    );


  }




  const shipping = 60;



  const grandTotal =
  cart.total + shipping;







  return (

    <main className="
      mx-auto
      max-w-6xl
      px-6
      py-10
    ">



      <h1 className="
        mb-8
        text-3xl
        font-bold
      ">
        Checkout
      </h1>







      <div className="
        grid
        gap-8
        lg:grid-cols-3
      ">





        <section className="
          lg:col-span-2
          rounded-xl
          border
          bg-white
          p-6
        ">



          <ShippingForm

            divisions={
              divisions
            }

          />



        </section>









        <aside>



          <div className="
            rounded-xl
            border
            bg-white
            p-6
          ">



            <h2 className="
              mb-5
              text-lg
              font-semibold
            ">
              Order Summary
            </h2>







            {
              cart.items.map(

                item => (

                  <div

                    key={item.id}

                    className="
                      mb-3
                      flex
                      justify-between
                      text-sm
                    "

                  >


                    <span>

                      {item.product.name}

                      {" × "}

                      {item.quantity}

                    </span>





                    <span>

                      ৳
                      {
                        (
                          item.unit_price *
                          item.quantity
                        ).toFixed(2)
                      }

                    </span>


                  </div>


                )

              )
            }








            <hr className="my-5"/>







            <div className="
              flex
              justify-between
              text-sm
            ">


              <span>
                Subtotal
              </span>



              <span>
                ৳ {cart.total.toFixed(2)}
              </span>


            </div>









            <div className="
              mt-3
              flex
              justify-between
              text-sm
            ">


              <span>
                Shipping
              </span>



              <span>
                ৳ {shipping}
              </span>


            </div>









            <div className="
              mt-5
              flex
              justify-between
              border-t
              pt-5
              font-semibold
            ">


              <span>
                Total
              </span>




              <span>
                ৳ {grandTotal.toFixed(2)}
              </span>


            </div>





          </div>



        </aside>





      </div>





    </main>

  );

}