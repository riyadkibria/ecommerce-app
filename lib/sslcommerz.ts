const IS_LIVE =
  process.env.SSLC_IS_LIVE === "true";

const BASE_URL =
  IS_LIVE
    ? "https://securepay.sslcommerz.com"
    : "https://sandbox.sslcommerz.com";

export interface SSLSessionPayloads {
  transactionId: string;
  amount: number;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  address: string;
  city: string;
  postcode: string;
}

export async function createSSLSession(
  payload: SSLSessionPayloads
) {
  const response = await fetch(
    `${BASE_URL}/gwprocess/v4/api.php`,
    {
      method: "POST",

      headers: {
        "Content-Type":
          "application/x-www-form-urlencoded",
      },

      body: new URLSearchParams({
        /*
        ====================
        Merchant
        ====================
        */

        store_id:
          process.env.SSLC_STORE_ID!,

        store_passwd:
          process.env.SSLC_STORE_PASSWORD!,

        /*
        ====================
        Transaction
        ====================
        */

        total_amount:
          payload.amount.toString(),

        currency:
          "BDT",

        tran_id:
          payload.transactionId,

        /*
        ====================
        Callback URLs
        ====================
        */

        success_url:
          `${process.env.NEXT_PUBLIC_APP_URL}/api/payment/success`,

        fail_url:
          `${process.env.NEXT_PUBLIC_APP_URL}/api/payment/fail`,

        cancel_url:
          `${process.env.NEXT_PUBLIC_APP_URL}/api/payment/cancel`,

        ipn_url:
          `${process.env.NEXT_PUBLIC_APP_URL}/api/payment/ipn`,

        /*
        ====================
        Customer
        ====================
        */

        cus_name:
          payload.customerName,

        cus_email:
          payload.customerEmail,

        cus_add1:
          payload.address,

        cus_city:
          payload.city,

        cus_postcode:
          payload.postcode,

        cus_country:
          "Bangladesh",

        cus_phone:
          payload.customerPhone,

        /*
        ====================
        Shipping
        ====================
        */

        shipping_method:
          "YES",

        ship_name:
          payload.customerName,

        ship_add1:
          payload.address,

        ship_city:
          payload.city,

        ship_postcode:
          payload.postcode,

        ship_country:
          "Bangladesh",

        /*
        ====================
        Product
        ====================
        */

        product_name:
          "Online Order",

        product_category:
          "Ecommerce",

        product_profile:
          "general",
      }),
    }
  );

  if (!response.ok) {
    throw new Error(
      "Failed to create SSL session."
    );
  }

  const data =
    await response.json();

  console.log(
    "SSL SESSION RESPONSE",
    data
  );

  return data;
}

/*
=========================================
Validate Payment
=========================================
*/

export async function validateSSLPayment(
  valId: string
) {
  const validationUrl =
    `${BASE_URL}/validator/api/validationserverAPI.php` +
    `?val_id=${encodeURIComponent(valId)}` +
    `&store_id=${encodeURIComponent(
      process.env.SSLC_STORE_ID!
    )}` +
    `&store_passwd=${encodeURIComponent(
      process.env.SSLC_STORE_PASSWORD!
    )}` +
    `&v=1` +
    `&format=json`;

  console.log(
    "SSL VALIDATION URL",
    validationUrl
  );

  const response =
    await fetch(validationUrl, {
      method: "GET",
      cache: "no-store",
    });

  if (!response.ok) {
    throw new Error(
      "SSL validation request failed."
    );
  }

  const data =
    await response.json();

  console.log(
    "SSL VALIDATION RESPONSE",
    data
  );

  return data;
}