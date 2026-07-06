"use client";

import { LineChart, Line, XAxis, YAxis, ResponsiveContainer, CartesianGrid } from "recharts";
import type { TrendPoint } from "@/types";

/** Reading/Listening trends track raw correct answers over time. */
export function ListeningChart({ data }: { data: TrendPoint[] }) {
  return (
    <div className="card p-5">
      <p className="font-display font-semibold text-ink">Listening</p>
      <div className="mt-3 h-40">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
            <CartesianGrid vertical={false} stroke="#EEF0FB" />
            <XAxis dataKey="date" hide />
            <YAxis domain={[0, 40]} ticks={[0, 10, 20, 30, 40]} tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: "#6B7280" }} />
            <Line type="monotone" dataKey="band" stroke="#22C55E" strokeWidth={3} dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
