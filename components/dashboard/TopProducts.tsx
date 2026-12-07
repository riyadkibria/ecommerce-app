interface Product {

  id: string;

  name: string;

  thumbnail: string | null;

  stock: number;

  price: number;

  sold: number;

  revenue: number;

}

interface Props {

  products: Product[];

}

export default function TopProducts({

  products,

}: Props) {

  return (

    <section
      className="
        rounded-xl
        border
        bg-white
        p-6
      "
    >

      <div
        className="
          mb-6
          flex
          items-center
          justify-between
        "
      >

        <h2
          className="
            text-xl
            font-bold
          "
        >

          Top Selling Products

        </h2>

        <span
          className="
            text-sm
            text-gray-500
          "
        >

          Top 10

        </span>

      </div>

      <div className="overflow-x-auto">

        <table
          className="
            w-full
            text-left
          "
        >

          <thead>

            <tr
              className="
                border-b
              "
            >

              <th className="pb-3">

                Product

              </th>

              <th className="pb-3">

                Stock

              </th>

              <th className="pb-3">

                Sold

              </th>

              <th className="pb-3">

                Price

              </th>

              <th className="pb-3 text-right">

                Revenue

              </th>

            </tr>

          </thead>

          <tbody>

            {

              products.length === 0 ? (

                <tr>

                  <td
                    colSpan={5}
                    className="
                      py-10
                      text-center
                      text-gray-500
                    "
                  >

                    No products found.

                  </td>

                </tr>

              ) : (

                products.map(

                  (product) => (

                    <tr
                      key={product.id}
                      className="
                        border-b
                        last:border-none
                      "
                    >

                      <td
                        className="
                          py-4
                        "
                      >

                        <div
                          className="
                            flex
                            items-center
                            gap-3
                          "
                        >

                          {

                            product.thumbnail ? (

                              <img

                                src={
                                  product.thumbnail
                                }

                                alt={
                                  product.name
                                }

                                className="
                                  h-12
                                  w-12
                                  rounded-lg
                                  object-cover
                                "

                              />

                            ) : (

                              <div
                                className="
                                  flex
                                  h-12
                                  w-12
                                  items-center
                                  justify-center
                                  rounded-lg
                                  bg-gray-200
                                  text-xs
                                  text-gray-500
                                "
                              >

                                N/A

                              </div>

                            )

                          }

                          <div>

                            <p
                              className="
                                font-semibold
                              "
                            >

                              {

                                product.name

                              }

                            </p>

                          </div>

                        </div>

                      </td>

                      <td>

                        {

                          product.stock

                        }

                      </td>

                      <td>

                        {

                          product.sold

                        }

                      </td>

                      <td>

                        ৳

                        {

                          product.price.toFixed(2)

                        }

                      </td>

                      <td
                        className="
                          text-right
                          font-semibold
                        "
                      >

                        ৳

                        {

                          product.revenue.toFixed(2)

                        }

                      </td>

                    </tr>

                  )

                )

              )

            }

          </tbody>

        </table>

      </div>

    </section>

  );

}