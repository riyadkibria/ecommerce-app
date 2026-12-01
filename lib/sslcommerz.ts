const IS_LIVE =
  process.env.SSLC_IS_LIVE === "true";


const BASE_URL =
  IS_LIVE
    ? "https://securepay.sslcommerz.com"
    : "https://sandbox.sslcommerz.com";





export interface SSLSessionPayload {

  transactionId:string;

  amount:number;

  customerName:string;

  customerEmail:string;

  customerPhone:string;

  address:string;

  city:string;

  postcode:string;

}







export async function createSSLSession(
  payload:SSLSessionPayload
) {


const response =
await fetch(

`${BASE_URL}/gwprocess/v4/api.php`,

{


method:"POST",



headers:{


"Content-Type":

"application/x-www-form-urlencoded",


},





body:new URLSearchParams({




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
Customer Information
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
Shipping Information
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
Product Information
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






const data =
await response.json();





console.log(
"SSL RESPONSE:",
data
);






return data;


}