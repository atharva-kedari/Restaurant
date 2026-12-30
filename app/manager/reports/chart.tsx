"use client";
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { formatMoney } from "../../../lib/money";

export default function Chart({ data }: { data: { name: string; paise: number }[] }) {
  return (
    <ResponsiveContainer width="100%" height={240}>
      <BarChart data={data}>
        <XAxis dataKey="name" stroke="#b5b0a6" />
        <YAxis stroke="#b5b0a6" tickFormatter={(v: number) => `₹${v / 100}`} width={70} />
        <Tooltip formatter={(v) => [formatMoney(Number(v)), "Sales"]} contentStyle={{ background: "#1b1b1b", border: "1px solid #3a3020" }} />
        <Bar dataKey="paise" fill="#d4af37" />
      </BarChart>
    </ResponsiveContainer>
  );
}
