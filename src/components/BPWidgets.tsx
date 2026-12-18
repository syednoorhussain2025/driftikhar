"use client";

import { useMemo } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ResponsiveContainer,
  CartesianGrid,
  ReferenceLine,
} from "recharts";

export type BPPoint = {
  datetime_utc: string;
  systolic: number;
  diastolic: number;
};

const tickFmt = new Intl.DateTimeFormat(undefined, {
  month: "short",
  day: "2-digit",
}).format;
const tipFmt = new Intl.DateTimeFormat(undefined, {
  year: "numeric",
  month: "short",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
}).format;

/* ------------------------- Highlighted average BP ------------------------- */

function classify(sys: number, dia: number) {
  if (sys >= 140 || dia >= 90)
    return {
      label: "High",
      box: "bg-red-50 ring-red-300",
      text: "text-red-700",
      pill: "bg-red-100 text-red-800 ring-red-300",
    };
  if (sys >= 130 || dia >= 80)
    return {
      label: "Elevated",
      box: "bg-amber-50 ring-amber-300",
      text: "text-amber-700",
      pill: "bg-amber-100 text-amber-800 ring-amber-300",
    };
  return {
    label: "Normal",
    box: "bg-emerald-50 ring-emerald-300",
    text: "text-emerald-700",
    pill: "bg-emerald-100 text-emerald-800 ring-emerald-300",
  };
}

export function AvgBloodPressure({
  sys,
  dia,
}: {
  sys: number;
  dia: number;
}) {
  const ok = Number.isFinite(sys) && Number.isFinite(dia);
  const c = ok
    ? classify(sys, dia)
    : {
        label: "",
        box: "bg-white/80 ring-slate-200",
        text: "text-slate-500",
        pill: "",
      };
  return (
    <div
      className={`mt-4 rounded-xl p-4 ring-2 shadow-sm ${c.box}`}
      aria-label="Average blood pressure"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-semibold text-slate-800">
          Average Blood Pressure
        </span>
        {ok && (
          <span
            className={`rounded-full px-2 py-0.5 text-xs font-semibold ring-1 ${c.pill}`}
          >
            {c.label}
          </span>
        )}
      </div>
      <div className={`mt-1 tabular-nums ${c.text}`}>
        {ok ? (
          <>
            <span className="text-3xl font-bold">
              {Math.round(sys)}/{Math.round(dia)}
            </span>{" "}
            <span className="text-sm font-medium">mmHg</span>
          </>
        ) : (
          <span className="text-2xl font-semibold">—</span>
        )}
      </div>
    </div>
  );
}

/* ------------------------------ BP line chart ------------------------------ */

function BPTooltip({ active, payload }: any) {
  if (!active || !payload?.length) return null;
  const p = payload[0].payload as { t: number; systolic: number; diastolic: number };
  return (
    <div className="rounded-lg bg-white px-3 py-2 text-xs shadow ring-1 ring-slate-200">
      <div className="font-medium text-slate-800">{tipFmt(new Date(p.t))}</div>
      <div className="mt-1 text-rose-600">Systolic: {p.systolic} mmHg</div>
      <div className="text-blue-600">Diastolic: {p.diastolic} mmHg</div>
    </div>
  );
}

export function BPChart({
  data,
  href,
}: {
  data: BPPoint[];
  href?: string;
}) {
  const series = useMemo(
    () =>
      [...data]
        .map((d) => ({
          t: new Date(d.datetime_utc).getTime(),
          systolic: d.systolic,
          diastolic: d.diastolic,
        }))
        .sort((a, b) => a.t - b.t),
    [data]
  );

  return (
    <section className="w-full max-w-full overflow-hidden rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200/60">
      <div className="mb-3 text-sm font-semibold text-slate-800">
        Blood Pressure
      </div>
      {series.length === 0 ? (
        <div className="text-sm text-slate-600">
          No blood pressure readings in the selected range.
        </div>
      ) : (
        <>
          <div className="h-64 w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={series}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis
                  dataKey="t"
                  type="number"
                  scale="time"
                  domain={["dataMin", "dataMax"]}
                  tick={{ fill: "#334155", fontSize: 12 }}
                  tickFormatter={(v: number) => tickFmt(new Date(v))}
                />
                <YAxis
                  domain={[50, "auto"]}
                  tick={{ fill: "#334155", fontSize: 12 }}
                />
                <Tooltip content={<BPTooltip />} />
                <Legend />
                <ReferenceLine
                  y={120}
                  stroke="#10b981"
                  strokeDasharray="4 4"
                />
                <ReferenceLine
                  y={80}
                  stroke="#10b981"
                  strokeDasharray="4 4"
                />
                <Line
                  name="Systolic"
                  type="monotone"
                  dataKey="systolic"
                  stroke="#e11d48"
                  strokeWidth={3}
                  dot={{ r: 3, strokeWidth: 1, stroke: "#1f2937", fill: "#fff" }}
                  activeDot={{ r: 5 }}
                  isAnimationActive={false}
                />
                <Line
                  name="Diastolic"
                  type="monotone"
                  dataKey="diastolic"
                  stroke="#2563eb"
                  strokeWidth={3}
                  dot={{ r: 3, strokeWidth: 1, stroke: "#1f2937", fill: "#fff" }}
                  activeDot={{ r: 5 }}
                  isAnimationActive={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <p className="mt-2 text-xs text-slate-500">
            Dashed green lines mark the normal levels (120 and 80 mmHg).
          </p>
          {href && (
            <div className="mt-3">
              <a
                href={href}
                className="inline-flex items-center gap-2 rounded-lg bg-slate-100 px-3 py-2 text-xs font-medium text-slate-700 ring-1 ring-slate-200 hover:bg-slate-200 focus:outline-none focus:ring-2 focus:ring-slate-400"
              >
                View all blood pressure readings
              </a>
            </div>
          )}
        </>
      )}
    </section>
  );
}
