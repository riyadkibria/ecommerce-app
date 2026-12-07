"use server";

import { createClient }
from "@/lib/supabase/server";

interface TopProduct {

  id: string;

  name: string;

  thumbnail: string | null;

  stock: number;

  price: number;

  sold: number;

  revenue: number;

}

export async function getTopProducts(): Promise<TopProduct[]> {

  const supabase =
    await createClient();

  const {
    data,
    error,
  } =
  await supabase

    .from("order_items")

    .select(`
      quantity,
      total_price,

      products(
        id,
        name,
        thumbnail,
        stock,
        price
      )
    `);

  if (error) {

    throw new Error(
      error.message
    );

  }

  const map =
    new Map<
      string,
      TopProduct
    >();

  (data ?? []).forEach(

    (item: any) => {

      const product =
        Array.isArray(item.products)
          ? item.products[0]
          : item.products;

      if (!product) {

        return;

      }

      if (
        !map.has(product.id)
      ) {

        map.set(

          product.id,

          {

            id:
              product.id,

            name:
              product.name,

            thumbnail:
              product.thumbnail,

            stock:
              Number(
                product.stock ?? 0
              ),

            price:
              Number(
                product.price ?? 0
              ),

            sold: 0,

            revenue: 0,

          }

        );

      }

      const existing =
        map.get(product.id)!;

      existing.sold +=
        Number(
          item.quantity ?? 0
        );

      existing.revenue +=
        Number(
          item.total_price ?? 0
        );

    }

  );

  return Array.from(
    map.values()
  )
    .sort(

      (
        a,
        b
      ) =>

        b.sold - a.sold

    )
    .slice(
      0,
      10
    );

}