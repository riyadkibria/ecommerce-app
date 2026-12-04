import { connection } from "next/server";

import Link from "next/link";
import type { ReactNode } from "react";
import { getOrderSummary } from "@/app/services/order/get-order-summary";

interface Props {
  searchParams: Promise<{
    order?: string;
  }>;
}

/* -------------------------------------------------------------------------- */
/*  Helpers                                                                   */
/* -------------------------------------------------------------------------- */

const formatMoney = (value: unknown) =>
  `৳${Number(value ?? 0).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const humanize = (value?: string | null) =>
  value
    ? value
        .replace(/[_-]+/g, " ")
        .toLowerCase()
        .replace(/^\w/, (c) => c.toUpperCase())
    : "—";

type Tone = "success" | "warning" | "danger" | "neutral";

const toneFor = (value?: string | null): Tone => {
  const v = (value ?? "").toLowerCase();
  if (["paid", "success", "completed", "confirmed", "delivered"].includes(v))
    return "success";
  if (["pending", "processing", "shipped", "in_transit", "created"].includes(v))
    return "warning";
  if (["failed", "cancelled", "canceled", "refunded"].includes(v))
    return "danger";
  return "neutral";
};

const toneClasses: Record<Tone, string> = {
  success: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
  warning: "bg-amber-50 text-amber-700 ring-amber-600/20",
  danger: "bg-red-50 text-red-700 ring-red-600/20",
  neutral: "bg-slate-100 text-slate-700 ring-slate-500/20",
};

/* -------------------------------------------------------------------------- */
/*  Small UI building blocks                                                  */
/* -------------------------------------------------------------------------- */

function Badge({ value }: { value?: string | null }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${
        toneClasses[toneFor(value)]
      }`}
    >
      {humanize(value)}
    </span>
  );
}

function Card({
  title,
  icon,
  children,
}: {
  title: string;
  icon: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
      <header className="flex items-center gap-3 border-b border-slate-100 px-6 py-4">
        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
          {icon}
        </span>
        <h2 className="text-base font-semibold text-slate-900">{title}</h2>
      </header>
      <div className="px-6 py-5">{children}</div>
    </section>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="space-y-1">
      <dt className="text-xs font-medium text-slate-500">{label}</dt>
      <dd className="text-sm font-medium text-slate-900 break-words">
        {children}
      </dd>
    </div>
  );
}

/* Icons (inline, no dependency) */

const iconProps = {
  width: 18,
  height: 18,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
};

const ReceiptIcon = () => (
  <svg {...iconProps}>
    <path d="M6 3h12v18l-3-2-3 2-3-2-3 2V3z" />
    <path d="M9 8h6M9 12h6" />
  </svg>
);
const PinIcon = () => (
  <svg {...iconProps}>
    <path d="M12 21s7-5.5 7-11a7 7 0 1 0-14 0c0 5.5 7 11 7 11z" />
    <circle cx="12" cy="10" r="2.5" />
  </svg>
);
const TruckIcon = () => (
  <svg {...iconProps}>
    <path d="M3 6h11v10H3zM14 10h4l3 3v3h-7" />
    <circle cx="7" cy="18" r="1.8" />
    <circle cx="17" cy="18" r="1.8" />
  </svg>
);
const BagIcon = () => (
  <svg {...iconProps}>
    <path d="M5 8h14l-1 12H6L5 8z" />
    <path d="M9 8V6a3 3 0 0 1 6 0v2" />
  </svg>
);
const CardIcon = () => (
  <svg {...iconProps}>
    <rect x="3" y="5" width="18" height="14" rx="2" />
    <path d="M3 10h18" />
  </svg>
);

/* -------------------------------------------------------------------------- */
/*  Page                                                                      */
/* -------------------------------------------------------------------------- */

export default async function PaymentSuccessPage({ searchParams }: Props) {
  const { order } = await searchParams;

  /* ---- Missing order ---- */
  if (!order) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50 p-6">
        <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-sm">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-amber-50 text-amber-600">
            <svg {...iconProps} width={24} height={24}>
              <circle cx="12" cy="12" r="9" />
              <path d="M12 8v5M12 16.5v.01" />
            </svg>
          </div>
          <h1 className="text-xl font-semibold text-slate-900">
            Order information missing
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            We couldn&rsquo;t find an order number in this link. Check your
            confirmation email or return to the shop.
          </p>
          <Link
            href="/"
            className="mt-6 inline-flex items-center justify-center rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-slate-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
          >
            Back to shop
          </Link>
        </div>
      </main>
    );
  }

  /* ---- Data ---- */
  const data = await getOrderSummary(order);

  const items = data.items ?? [];
  const shipment = data.shipment;
  const payment = data.payment;

  /* ---- Render ---- */
  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10 sm:px-6 lg:py-14">
      <div className="mx-auto max-w-6xl space-y-8">
        {/* ------------------------------ HERO ------------------------------ */}
        <section className="overflow-hidden rounded-3xl border border-emerald-100 bg-gradient-to-br from-emerald-50 via-white to-white p-8 sm:p-12">
          <div className="flex flex-col items-center gap-6 text-center sm:flex-row sm:items-center sm:text-left">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-white shadow-lg shadow-emerald-600/25">
              <svg
                width="30"
                height="30"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden
              >
                <path d="M5 12.5l4.5 4.5L19 7.5" />
              </svg>
            </div>

            <div className="flex-1">
              <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
                Payment successful
              </h1>
              <p className="mt-2 text-slate-600">
                Thank you! Your order is confirmed and we&rsquo;re getting it
                ready.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white px-5 py-3 text-center sm:text-right">
              <p className="text-xs font-medium text-slate-500">Order number</p>
              <p className="mt-0.5 font-mono text-lg font-semibold text-slate-900">
                #{data.order_number}
              </p>
            </div>
          </div>
        </section>

        {/* ----------------------------- CONTENT ---------------------------- */}
        <div className="grid gap-6 lg:grid-cols-3">
          {/* ---------- LEFT COLUMN ---------- */}
          <div className="space-y-6 lg:col-span-2">
            {/* Products */}
            <Card title="Items in your order" icon={<BagIcon />}>
              {items.length === 0 ? (
                <p className="text-sm text-slate-500">No items found.</p>
              ) : (
                <ul className="divide-y divide-slate-100">
                  {items.map((item: any) => (
                    <li
                      key={item.id}
                      className="flex items-center justify-between gap-4 py-4 first:pt-0 last:pb-0"
                    >
                      <div className="flex min-w-0 items-center gap-4">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-sm font-semibold text-slate-600">
                          {item.quantity}×
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-slate-900">
                            {item.products?.name ?? "Product"}
                          </p>
                          <p className="mt-0.5 text-xs text-slate-500">
                            {formatMoney(item.unit_price)} each
                          </p>
                        </div>
                      </div>

                      <p className="shrink-0 text-sm font-semibold text-slate-900">
                        {formatMoney(item.unit_price * item.quantity)}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </Card>

            {/* Shipping + Delivery side by side on wide screens */}
            <div className="grid gap-6 md:grid-cols-2">
              <Card title="Shipping to" icon={<PinIcon />}>
                <dl className="space-y-4">
                  <Field label="Name">{data.customer_name}</Field>
                  <Field label="Phone">{data.customer_phone}</Field>
                  <Field label="Address">{data.address}</Field>
                </dl>
              </Card>

              <Card title="Delivery" icon={<TruckIcon />}>
                {shipment ? (
                  <dl className="space-y-4">
                    <Field label="Courier">{shipment.courier}</Field>
                    <Field label="Shipping status">
                      <Badge value={shipment.shipping_status} />
                    </Field>
                    <Field label="Tracking ID">
                      {shipment.tracking_id ? (
                        <span className="font-mono">{shipment.tracking_id}</span>
                      ) : (
                        <span className="text-slate-500">Processing</span>
                      )}
                    </Field>
                  </dl>
                ) : (
                  <p className="text-sm text-slate-500">
                    Shipment information isn&rsquo;t available yet. It will
                    appear here once your order is handed to the courier.
                  </p>
                )}
              </Card>
            </div>
          </div>

          {/* ---------- RIGHT COLUMN ---------- */}
          <aside className="space-y-6 lg:sticky lg:top-6 lg:self-start">
            {/* Order status */}
            <Card title="Order status" icon={<ReceiptIcon />}>
              <dl className="space-y-4">
                <div className="flex items-center justify-between">
                  <dt className="text-sm text-slate-500">Order</dt>
                  <dd>
                    <Badge value={data.order_status} />
                  </dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-sm text-slate-500">Payment</dt>
                  <dd>
                    <Badge value={data.payment_status} />
                  </dd>
                </div>
              </dl>
            </Card>

            {/* Payment summary */}
            <Card title="Payment summary" icon={<CardIcon />}>
              <dl className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <dt className="text-slate-500">Subtotal</dt>
                  <dd className="font-medium text-slate-900">
                    {formatMoney(data.subtotal)}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-slate-500">Shipping</dt>
                  <dd className="font-medium text-slate-900">
                    {formatMoney(data.shipping_cost)}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between border-t border-slate-100 pt-4">
                  <dt className="font-semibold text-slate-900">Total</dt>
                  <dd className="text-2xl font-bold tracking-tight text-slate-900">
                    {formatMoney(data.total)}
                  </dd>
                </div>
              </dl>

              {payment && (
                <p className="mt-5 flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-600">
                  <span>Paid via</span>
                  <span className="font-medium text-slate-900">
                    {payment.gateway}
                  </span>
                </p>
              )}
            </Card>

            <Link
              href="/"
              className="flex w-full items-center justify-center rounded-xl bg-slate-900 px-5 py-3 text-sm font-medium text-white transition hover:bg-slate-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
            >
              Continue shopping
            </Link>
          </aside>
        </div>
      </div>
    </main>
  );
}