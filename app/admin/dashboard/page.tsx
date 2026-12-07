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
        bg-gray-100
        p-8
      "
    >

      <div
        className="
          mx-auto
          max-w-7xl
          space-y-8
        "
      >

        <section>

          <h1
            className="
              text-4xl
              font-bold
            "
          >
            Admin Dashboard
          </h1>

          <p
            className="
              mt-2
              text-gray-500
            "
          >
            Welcome back. Here's what's happening today.
          </p>

        </section>

        <section
          className="
            grid
            gap-6
            sm:grid-cols-2
            lg:grid-cols-4
          "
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

        <RevenueChart
          data={revenueData}
        />

        <RecentOrders />

        <TopProducts
          products={topProducts}
        />

        <div
          className="
            grid
            gap-8
            lg:grid-cols-2
          "
        >

          <LowStockProducts />

          <PendingShipments />

        </div>

      </div>

    </main>

  );

}