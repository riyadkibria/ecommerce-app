"use server";

import { createClient } from "@/lib/supabase/server";

export async function getLowStockProducts() {

  const supabase =
    await createClient();

  const {
    data,
    error,
  } =
  await supabase

    .from("products")

    .select(`
      id,
      name,
      stock,
      price,
      thumbnail,
      rating
    `)

    .lte(
      "stock",
      10
    )

    .order(
      "stock",
      {
        ascending: true,
      }
    )

    .limit(10);

  if(error){

    throw new Error(
      error.message
    );

  }

  return data ?? [];

}