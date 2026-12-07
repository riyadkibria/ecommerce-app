"use client";

import {

  ResponsiveContainer,

  LineChart,

  Line,

  CartesianGrid,

  Tooltip,

  XAxis,

  YAxis,

} from "recharts";

interface Props{

  data:any[];

}

export default function RevenueChart({

  data,

}:Props){

  return(

    <div
      className="
      rounded-xl
      border
      bg-white
      p-6
      shadow-sm
      h-[420px]
    "
    >

      <h2
        className="
        mb-6
        text-2xl
        font-bold
      "
      >

        Monthly Revenue

      </h2>

      <ResponsiveContainer
        width="100%"
        height="90%"
      >

        <LineChart
          data={data}
        >

          <CartesianGrid
            strokeDasharray="3 3"
          />

          <XAxis
            dataKey="month"
          />

          <YAxis />

          <Tooltip />

          <Line

            type="monotone"

            dataKey="revenue"

            stroke="#2563eb"

            strokeWidth={3}

          />

        </LineChart>

      </ResponsiveContainer>

    </div>

  );

}