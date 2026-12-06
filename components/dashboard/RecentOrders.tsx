import { getRecentOrders }
from "@/app/services/dashboard/get-recent-orders";

export default async function RecentOrders(){

  const orders =
    await getRecentOrders();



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

        Recent Orders

      </h2>



      <div
        className="
        overflow-x-auto
      "
      >

        <table
          className="
          w-full
          text-sm
        "
        >

          <thead>

            <tr
              className="
              border-b
              text-left
            "
            >

              <th className="pb-3">
                Order
              </th>

              <th className="pb-3">
                Customer
              </th>

              <th className="pb-3">
                Amount
              </th>

              <th className="pb-3">
                Payment
              </th>

              <th className="pb-3">
                Order
              </th>

              <th className="pb-3">
                Shipping
              </th>

              <th className="pb-3">
                Date
              </th>

            </tr>

          </thead>



          <tbody>

          {

            orders.map(

              (order:any)=>(

                <tr
                  key={order.id}
                  className="
                  border-b
                  "
                >

                  <td className="py-4">

                    {order.order_number}

                  </td>



                  <td>

                    <div>

                      <p className="font-medium">

                        {order.customer_name}

                      </p>

                      <p className="text-gray-500">

                        {order.customer_phone}

                      </p>

                    </div>

                  </td>



                  <td>

                    ৳

                    {Number(order.total)
                      .toFixed(2)}

                  </td>



                  <td>

                    {order.payment_status}

                  </td>



                  <td>

                    {order.order_status}

                  </td>



                  <td>

                    {

                      order.shipments?.[0]
                        ?.shipping_status
                        ??

                      "-"

                    }

                  </td>



                  <td>

                    {

                      new Date(
                        order.created_at
                      )
                      .toLocaleDateString()

                    }

                  </td>

                </tr>

              )

            )

          }

          </tbody>

        </table>

      </div>

    </section>

  );

}