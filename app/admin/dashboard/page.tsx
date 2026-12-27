import { getDashboardSummary }
from "@/app/services/dashboard/get-dashboard-summary";

import { getMonthlyRevenue }
from "@/app/services/dashboard/get-monthly-revenue";

import { getTopProducts }
from "@/app/services/dashboard/get-top-products";

import StatCard
from "@/components/dashboard/StatCard";

import RevenueChart
from "@/components/dashboard/RevenueChart";

import RecentOrders
from "@/components/dashboard/RecentOrders";

import LowStockProducts
from "@/components/dashboard/LowStockProducts";

import PendingShipments
from "@/components/dashboard/PendingShipments";

import TopProducts
from "@/components/dashboard/TopProducts";

export const instant = false;

// Gives each child component's outer element the same card finish.
const cardFinish = `
  [&>*]:min-w-0
  [&>*]:rounded-2xl
  [&>*]:border
  [&>*]:border-slate-200
  [&>*]:shadow-sm
`;

export default async function DashboardPage() {

  const [
    data,
    revenueData,
    topProducts
  ] = await Promise.all([

    getDashboardSummary(),

    getMonthlyRevenue(),

    getTopProducts()

  ]);

  return (

    <main
      className="
        min-h-screen
        bg-slate-50
        px-4
        py-6
        antialiased
        sm:px-6
        lg:px-8
        lg:py-10
      "
    >

      <div
        className="
          mx-auto
          max-w-7xl
          space-y-6
        "
      >

        <section
          className="
            rounded-3xl
            bg-gradient-to-br
            from-slate-900
            via-slate-900
            to-indigo-950
            px-6
            py-8
            sm:px-10
            sm:py-10
          "
        >

          <h1
            className="
              text-3xl
              font-semibold
              tracking-tight
              text-white
              sm:text-4xl
            "
          >
            Admin Dashboard
          </h1>

          <p
            className="
              mt-2
              text-slate-300
            "
          >
            Welcome back. Here's what's happening today.
          </p>

        </section>

        <section
          className={`
            grid
            gap-4
            sm:grid-cols-2
            lg:grid-cols-4
            ${cardFinish}
          `}
        >

          <StatCard
            title="Revenue"
            value={`৳ ${data.revenue.totalRevenue.toFixed(2)}`}
          />

          <StatCard
            title="Orders"
            value={data.orders.totalOrders ?? 0}
            subtitle={`${data.orders.confirmedOrders ?? 0} Confirmed`}
          />

          <StatCard
            title="Products"
            value={data.products.totalProducts ?? 0}
            subtitle={`${data.products.lowStockProducts ?? 0} Low Stock`}
          />

          <StatCard
            title="Customers"
            value={data.customers.customers ?? 0}
          />

          <StatCard
            title="Paid Payments"
            value={data.payments.paidPayments ?? 0}
          />

          <StatCard
            title="Pending Payments"
            value={data.payments.pendingPayments ?? 0}
          />

          <StatCard
            title="Shipments"
            value={data.shipments.totalShipments ?? 0}
            subtitle={`${data.shipments.bookedShipments ?? 0} Booked`}
          />

          <StatCard
            title="Out Of Stock"
            value={data.products.outOfStock ?? 0}
          />

        </section>

        <div
          className={`
            grid
            grid-cols-1
            gap-6
            ${cardFinish}
          `}
        >

          <RevenueChart
            data={revenueData}
          />

          <RecentOrders />

          <TopProducts
            products={topProducts}
          />

        </div>

        <div
          className={`
            grid
            gap-6
            lg:grid-cols-2
            ${cardFinish}
          `}
        >

          <LowStockProducts />

          <PendingShipments />

        </div>

      </div>

    </main>

  );

}