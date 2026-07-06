"use client";

import { PieChart, Pie, Cell, ResponsiveContainer } from "recharts";

export function CompletionPie({ completed, total }: { completed: number; total: number }) {
  const pct = total > 0 ? Math.round((completed / total) * 100) : 0;
  const data = [
    { name: "Completed", value: completed },
    { name: "Remaining", value: Math.max(total - completed, 0) },
  ];
  const COLORS = ["#2563EB", "#E11D48"];

  return (
    <div className="card flex flex-col p-5">
      <p className="font-display font-semibold text-ink">Completed</p>
      <div className="relative mt-2 h-40">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={data} innerRadius={42} outerRadius={64} paddingAngle={2} dataKey="value" startAngle={90} endAngle={-270}>
              {data.map((_, i) => (
                <Cell key={i} fill={COLORS[i]} stroke="none" />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 grid place-items-center">
          <span className="font-display text-xl font-bold text-primary">{pct}%</span>
        </div>
      </div>
      <p className="mt-1 text-center text-xs text-ink-muted">
        {completed} of {total} practice tests
      </p>
    </div>
  );
}
