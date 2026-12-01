import dotenv from "dotenv";

dotenv.config({
  path: ".env.local",
});

const BASE_URL =
  process.env.REDX_BASE_URL!;

const TOKEN =
  process.env.REDX_TOKEN!;

async function main() {
  const response =
    await fetch(
      `${BASE_URL}/pickup/store`,
      {
        method: "POST",

        headers: {
          "Content-Type":
            "application/json",

          "API-ACCESS-TOKEN":
            `Bearer ${TOKEN}`,
        },

        body: JSON.stringify({
          name: "Main Warehouse",
          phone: "01700000000",
          address: "Dhaka",

          // Use a REAL RedX area id
          area_id: 1234,
        }),
      }
    );

  console.log("Status:", response.status);

  const text =
    await response.text();

  console.log(text);
}

main().catch(console.error);