"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import ShippingForm from "./ShippingForm";

import {
  getDistricts,
  getAreas,
} from "@/app/actions/shipping/location";

import {
  createCODOrder,
} from "@/app/actions/order/create-order";

import {
  createOnlineOrder,
} from "@/app/actions/payment/create-online-order";

interface Division {
  id: string;
  name: string;
}

interface District {
  id: string;
  name: string;
}

interface Area {
  id: string;
  name: string;
  redx_area_id: number | null;
  post_code: string | null;
}

interface Props {
  divisions: Division[];
}

type PaymentMethod =
  | "COD"
  | "ONLINE";

interface OrderResult {
  success: boolean;
  orderId: string;
  gatewayUrl?: string;
}

export default function ShippingFormLogic({
  divisions,
}: Props) {

  const router = useRouter();

  const [paymentMethod, setPaymentMethod] =
    useState<PaymentMethod>("COD");

  const [name, setName] =
    useState("");

  const [phone, setPhone] =
    useState("");

  const [address, setAddress] =
    useState("");

  const [districts, setDistricts] =
    useState<District[]>([]);

  const [areas, setAreas] =
    useState<Area[]>([]);

  const [selectedDivision, setSelectedDivision] =
    useState("");

  const [selectedDistrict, setSelectedDistrict] =
    useState("");

  const [selectedArea, setSelectedArea] =
    useState("");

  const [loading, setLoading] =
    useState(false);

  async function handleDivisionChange(
    divisionId: string
  ) {

    setSelectedDivision(divisionId);

    setSelectedDistrict("");
    setSelectedArea("");

    setDistricts([]);
    setAreas([]);

    if (!divisionId) return;

    const data =
      await getDistricts(divisionId);

    setDistricts(data);
  }

  async function handleDistrictChange(
    districtId: string
  ) {

    setSelectedDistrict(districtId);

    setSelectedArea("");

    setAreas([]);

    if (!districtId) return;

    const data =
      await getAreas(districtId);

    setAreas(data);
  }

  async function handleSubmitOrder() {

    try {

      setLoading(true);

      const baseOrderInput = {

        name: name.trim(),

        phone: phone.trim(),

        address: address.trim(),

        divisionId: selectedDivision,

        districtId: selectedDistrict,

        areaId: selectedArea,

      };

      if (

        !baseOrderInput.name ||

        !baseOrderInput.phone ||

        !baseOrderInput.address ||

        !baseOrderInput.divisionId ||

        !baseOrderInput.districtId ||

        !baseOrderInput.areaId

      ) {

        alert(
          "Please complete all fields"
        );

        return;
      }

      let result:
        OrderResult | null = null;

      /*
      =====================
      COD
      =====================
      */

      if (
        paymentMethod === "COD"
      ) {

        result =
          await createCODOrder({

            ...baseOrderInput,

            paymentMethod: "COD"

          });

      }

      /*
      =====================
      ONLINE
      =====================
      */

      else {

        result =
          await createOnlineOrder({

            ...baseOrderInput,

            paymentMethod: "ONLINE"

          });

      }

      console.log(
        "ORDER RESULT",
        result
      );

      if (
        !result ||
        !result.success
      ) {

        throw new Error(
          "Order failed"
        );

      }

      /*
      =====================
      ONLINE PAYMENT
      =====================
      */

      if (

        paymentMethod === "ONLINE"

        &&

        result.gatewayUrl

      ) {

        window.location.href =
          result.gatewayUrl;

        return;

      }

      /*
      =====================
      COD SUCCESS PAGE
      =====================
      */

      router.push(
        `/payment/success?order=${result.orderId}`
      );

    }

    catch (error) {

      console.error(error);

      alert(
        "Order failed"
      );

    }

    finally {

      setLoading(false);

    }

  }

  const buttonLabel =

    paymentMethod === "COD"

      ?

      "Place COD Order"

      :

      "Continue To Online Payment";

  return (

    <ShippingForm

      divisions={divisions}

      districts={districts}

      areas={areas}

      selectedDivision={selectedDivision}

      selectedDistrict={selectedDistrict}

      selectedArea={selectedArea}

      paymentMethod={paymentMethod}

      buttonLabel={buttonLabel}

      name={name}

      phone={phone}

      address={address}

      onNameChange={setName}

      onPhoneChange={setPhone}

      onAddressChange={setAddress}

      onDivisionChange={handleDivisionChange}

      onDistrictChange={handleDistrictChange}

      onAreaChange={setSelectedArea}

      onPaymentMethodChange={setPaymentMethod}

      onSubmitOrder={handleSubmitOrder}

      loading={loading}

    />

  );

}