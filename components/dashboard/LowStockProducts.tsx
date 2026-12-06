import Image from "next/image";

import { getLowStockProducts }
from "@/app/services/dashboard/get-low-stock-products";

export default async function LowStockProducts(){

  const products =
    await getLowStockProducts();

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
        text-red-600
      "
      >

        Low Stock Products

      </h2>

      <div className="space-y-4">

      {

        products.map(

          (product:any)=>(

            <div

              key={product.id}

              className="
              flex
              items-center
              justify-between
              border-b
              pb-4
            "

            >

              <div
                className="
                flex
                items-center
                gap-4
              "
              >

                <Image

                  src={
                    product.thumbnail
                  }

                  alt={
                    product.name
                  }

                  width={60}

                  height={60}

                  className="
                  rounded-lg
                "

                />

                <div>

                  <p
                    className="
                    font-semibold
                  "
                  >

                    {product.name}

                  </p>

                  <p
                    className="
                    text-sm
                    text-gray-500
                  "
                  >

                    ৳
                    {product.price}

                  </p>

                </div>

              </div>

              <span
                className="
                rounded-full
                bg-red-100
                px-3
                py-1
                text-sm
                font-semibold
                text-red-700
              "
              >

                {product.stock} left

              </span>

            </div>

          )

        )

      }

      </div>

    </section>

  );

}