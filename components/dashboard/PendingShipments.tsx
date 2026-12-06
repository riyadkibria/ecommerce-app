import { getPendingShipments }
from "@/app/services/dashboard/get-pending-shipments";

export default async function PendingShipments(){

  const shipments =
    await getPendingShipments();

  return (

    <section
      className="
      rounded-xl
      border
      bg-white
      p-6
      shadow-sm
    "
    >

      <h2
        className="
        mb-6
        text-2xl
        font-bold
      "
      >

        Pending Shipments

      </h2>

      <div className="space-y-4">

      {

        shipments.map(

          (shipment:any)=>(

            <div

              key={shipment.id}

              className="
              flex
              items-center
              justify-between
              border-b
              pb-4
            "

            >

              <div>

                <p
                  className="
                  font-semibold
                "
                >

                  {

                    shipment.orders
                    ?.order_number

                  }

                </p>

                <p
                  className="
                  text-sm
                  text-gray-500
                "
                >

                  {

                    shipment.orders
                    ?.customer_name

                  }

                </p>

                <p
                  className="
                  text-sm
                  text-gray-500
                "
                >

                  ৳

                  {

                    shipment.orders
                    ?.total

                  }

                </p>

              </div>

              <div
                className="
                text-right
              "
              >

                <p>

                  {

                    shipment.courier

                  }

                </p>

                <p
                  className="
                  text-sm
                  text-gray-500
                "
                >

                  {

                    shipment.shipping_status

                  }

                </p>

                <p
                  className="
                  text-xs
                  text-gray-400
                "
                >

                  {

                    shipment.tracking_id ??
                    "Tracking Pending"

                  }

                </p>

              </div>

            </div>

          )

        )

      }

      </div>

    </section>

  );

}