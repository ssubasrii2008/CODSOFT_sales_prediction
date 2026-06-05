import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import {
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Line,
  ComposedChart,
  BarChart,
  Bar,
  Cell,
  ReferenceLine,
} from "recharts";
import {
  ADVERTISING,
} from "@/lib/advertising-data";
import {
  tv,
  sales,
  tvLR,
  multipleLR,
  correlations,
} from "@/lib/regression";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Sales Prediction — ISLR Advertising Dataset" },
      {
        name: "description",
        content:
          "Interactive sales prediction with linear regression on the ISLR Advertising dataset (TV, Radio, Newspaper).",
      },
    ],
  }),
  component: SalesPredictionApp,
});

const NAVY = "oklch(0.35 0.12 260)";
const CORAL = "oklch(0.68 0.18 25)";
const TEAL = "oklch(0.62 0.12 195)";
const GOLD = "oklch(0.78 0.14 75)";

function Stat({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="rounded-xl border border-border bg-card p-5">
      <div className="text-xs uppercase tracking-wider text-muted-foreground">{label}</div>
      <div className="mt-2 text-3xl font-semibold text-foreground">{value}</div>
      {sub && <div className="mt-1 text-xs text-muted-foreground">{sub}</div>}
    </div>
  );
}

function Section({
  eyebrow,
  title,
  children,
}: {
  eyebrow: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="border-t border-border py-16">
      <div className="mx-auto max-w-6xl px-6">
        <div className="mb-8">
          <div className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
            {eyebrow}
          </div>
          <h2 className="mt-2 text-3xl font-semibold tracking-tight text-foreground">
            {title}
          </h2>
        </div>
        {children}
      </div>
    </section>
  );
}

function ScatterWithFit({
  xKey,
  xLabel,
  color,
}: {
  xKey: "tv" | "radio" | "newspaper";
  xLabel: string;
  color: string;
}) {
  const data = ADVERTISING.map((r) => ({ x: r[xKey], y: r.sales }));
  const xs = data.map((d) => d.x);
  const ys = data.map((d) => d.y);
  const { slope, intercept, r2 } = useMemo(() => {
    const n = xs.length;
    const mx = xs.reduce((s, v) => s + v, 0) / n;
    const my = ys.reduce((s, v) => s + v, 0) / n;
    let num = 0;
    let den = 0;
    for (let i = 0; i < n; i++) {
      num += (xs[i] - mx) * (ys[i] - my);
      den += (xs[i] - mx) ** 2;
    }
    const sl = num / den;
    const ic = my - sl * mx;
    let ssr = 0;
    let sst = 0;
    for (let i = 0; i < n; i++) {
      ssr += (ys[i] - (ic + sl * xs[i])) ** 2;
      sst += (ys[i] - my) ** 2;
    }
    return { slope: sl, intercept: ic, r2: 1 - ssr / sst };
  }, [xs, ys]);

  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const line = [
    { x: minX, y: intercept + slope * minX, scatterY: null as number | null },
    { x: maxX, y: intercept + slope * maxX, scatterY: null as number | null },
  ];
  const merged = [
    ...data.map((d) => ({ x: d.x, scatterY: d.y, y: null as number | null })),
    ...line,
  ];

  return (
    <div className="rounded-xl border border-border bg-card p-5">
      <div className="mb-4 flex items-baseline justify-between">
        <h3 className="text-lg font-semibold text-foreground">{xLabel} vs Sales</h3>
        <div className="text-xs text-muted-foreground">R² = {r2.toFixed(3)}</div>
      </div>
      <div className="h-72">
        <ResponsiveContainer>
          <ComposedChart data={merged} margin={{ top: 10, right: 20, bottom: 30, left: 10 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.92 0.01 255)" />
            <XAxis
              type="number"
              dataKey="x"
              name={xLabel}
              label={{ value: `${xLabel} budget ($k)`, position: "insideBottom", offset: -15, fill: "oklch(0.55 0.04 257)" }}
              tick={{ fill: "oklch(0.55 0.04 257)", fontSize: 12 }}
            />
            <YAxis
              type="number"
              label={{ value: "Sales (units)", angle: -90, position: "insideLeft", fill: "oklch(0.55 0.04 257)" }}
              tick={{ fill: "oklch(0.55 0.04 257)", fontSize: 12 }}
            />
            <Tooltip
              cursor={{ strokeDasharray: "3 3" }}
              contentStyle={{ borderRadius: 8, border: "1px solid oklch(0.9 0.01 255)" }}
            />
            <Scatter dataKey="scatterY" fill={color} />
            <Line dataKey="y" stroke={NAVY} strokeWidth={2.5} dot={false} activeDot={false} />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

function CorrelationHeatmap() {
  const labels = ["TV", "Radio", "Newspaper", "Sales"] as const;
  const matrix = [
    [1, correlations.tv_radio, correlations.tv_newspaper, correlations.tv_sales],
    [correlations.tv_radio, 1, correlations.radio_newspaper, correlations.radio_sales],
    [
      correlations.tv_newspaper,
      correlations.radio_newspaper,
      1,
      correlations.newspaper_sales,
    ],
    [
      correlations.tv_sales,
      correlations.radio_sales,
      correlations.newspaper_sales,
      1,
    ],
  ];
  const cellColor = (v: number) => {
    const intensity = Math.abs(v);
    return v >= 0
      ? `oklch(${0.97 - intensity * 0.45} ${0.05 + intensity * 0.15} 25)`
      : `oklch(${0.97 - intensity * 0.45} ${0.05 + intensity * 0.15} 240)`;
  };
  return (
    <div className="rounded-xl border border-border bg-card p-5">
      <div className="grid grid-cols-[auto_repeat(4,1fr)] gap-1.5">
        <div />
        {labels.map((l) => (
          <div key={l} className="pb-2 text-center text-xs font-medium text-muted-foreground">
            {l}
          </div>
        ))}
        {matrix.map((row, i) => (
          <div key={i} className="contents">
            <div className="flex items-center pr-3 text-xs font-medium text-muted-foreground">
              {labels[i]}
            </div>
            {row.map((v, j) => (
              <div
                key={`${i}-${j}`}
                className="flex aspect-square items-center justify-center rounded-md text-sm font-semibold"
                style={{ backgroundColor: cellColor(v), color: "oklch(0.2 0.04 265)" }}
              >
                {v.toFixed(2)}
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

function Predictor() {
  const [tvSpend, setTvSpend] = useState(150);
  const [radioSpend, setRadioSpend] = useState(25);
  const [newsSpend, setNewsSpend] = useState(20);

  const simplePred = tvLR.intercept + tvLR.slope * tvSpend;
  const multiPred =
    multipleLR.intercept +
    multipleLR.tv * tvSpend +
    multipleLR.radio * radioSpend +
    multipleLR.newspaper * newsSpend;

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="rounded-xl border border-border bg-card p-6">
        <h3 className="text-lg font-semibold text-foreground">Budget inputs ($k)</h3>
        <p className="mt-1 text-sm text-muted-foreground">
          Drag the sliders to see predicted sales update in real time.
        </p>
        <div className="mt-6 space-y-6">
          {[
            { label: "TV", value: tvSpend, set: setTvSpend, max: 300, color: CORAL },
            { label: "Radio", value: radioSpend, set: setRadioSpend, max: 50, color: TEAL },
            { label: "Newspaper", value: newsSpend, set: setNewsSpend, max: 120, color: GOLD },
          ].map((s) => (
            <div key={s.label}>
              <div className="flex items-baseline justify-between">
                <label className="text-sm font-medium text-foreground">{s.label}</label>
                <span className="text-sm tabular-nums text-muted-foreground">
                  ${s.value.toFixed(0)}k
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={s.max}
                step={1}
                value={s.value}
                onChange={(e) => s.set(Number(e.target.value))}
                className="mt-2 w-full accent-[oklch(0.35_0.12_260)]"
                style={{ accentColor: s.color }}
              />
            </div>
          ))}
        </div>
      </div>
      <div className="grid gap-4">
        <div
          className="rounded-xl p-6 text-white"
          style={{ background: `linear-gradient(135deg, ${NAVY}, oklch(0.45 0.14 280))` }}
        >
          <div className="text-xs uppercase tracking-wider opacity-80">
            Multiple regression prediction
          </div>
          <div className="mt-2 text-5xl font-semibold tabular-nums">
            {multiPred.toFixed(2)}
          </div>
          <div className="mt-1 text-sm opacity-80">units sold (TV + Radio + Newspaper)</div>
        </div>
        <div className="rounded-xl border border-border bg-card p-6">
          <div className="text-xs uppercase tracking-wider text-muted-foreground">
            Simple regression (TV only)
          </div>
          <div className="mt-2 text-3xl font-semibold tabular-nums text-foreground">
            {simplePred.toFixed(2)}
          </div>
          <div className="mt-1 text-xs text-muted-foreground">
            Sales = {tvLR.intercept.toFixed(2)} + {tvLR.slope.toFixed(4)} · TV
          </div>
        </div>
      </div>
    </div>
  );
}

function CoefficientsChart() {
  const data = [
    { name: "TV", value: multipleLR.tv, color: CORAL },
    { name: "Radio", value: multipleLR.radio, color: TEAL },
    { name: "Newspaper", value: multipleLR.newspaper, color: GOLD },
  ];
  return (
    <div className="rounded-xl border border-border bg-card p-5">
      <h3 className="mb-1 text-lg font-semibold text-foreground">
        Channel effectiveness (β coefficients)
      </h3>
      <p className="mb-4 text-sm text-muted-foreground">
        Additional units sold per extra $1k spent, holding other channels constant.
      </p>
      <div className="h-64">
        <ResponsiveContainer>
          <BarChart data={data} layout="vertical" margin={{ left: 20, right: 30 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.92 0.01 255)" horizontal={false} />
            <XAxis type="number" tick={{ fill: "oklch(0.55 0.04 257)", fontSize: 12 }} />
            <YAxis type="category" dataKey="name" tick={{ fill: "oklch(0.3 0.04 265)", fontSize: 13 }} width={80} />
            <Tooltip contentStyle={{ borderRadius: 8, border: "1px solid oklch(0.9 0.01 255)" }} />
            <ReferenceLine x={0} stroke="oklch(0.55 0.04 257)" />
            <Bar dataKey="value" radius={[0, 6, 6, 0]}>
              {data.map((d) => (
                <Cell key={d.name} fill={d.color} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

function SalesPredictionApp() {
  return (
    <div className="min-h-screen bg-background">
      {/* HERO */}
      <header className="relative overflow-hidden border-b border-border">
        <div
          className="absolute inset-0 opacity-[0.08]"
          style={{
            backgroundImage:
              "radial-gradient(circle at 20% 30%, oklch(0.55 0.18 25) 0, transparent 40%), radial-gradient(circle at 80% 70%, oklch(0.45 0.18 260) 0, transparent 40%)",
          }}
        />
        <div className="relative mx-auto max-w-6xl px-6 py-20">
          <div className="text-xs uppercase tracking-[0.25em] text-muted-foreground">
            ISLR Advertising Dataset · Linear Regression
          </div>
          <h1 className="mt-4 max-w-3xl text-5xl font-semibold tracking-tight text-foreground sm:text-6xl">
            Sales Prediction with Machine Learning
          </h1>
          <p className="mt-5 max-w-2xl text-lg text-muted-foreground">
            Forecast product sales from advertising spend across TV, Radio, and
            Newspaper channels — and decide where the next marketing dollar should go.
          </p>
          <div className="mt-10 grid gap-4 sm:grid-cols-4">
            <Stat label="Observations" value={String(ADVERTISING.length)} sub="markets" />
            <Stat label="TV → Sales R²" value={tvLR.r2.toFixed(2)} sub="simple regression" />
            <Stat label="Full model R²" value={multipleLR.r2.toFixed(2)} sub="TV + Radio + Newspaper" />
            <Stat label="RMSE" value={multipleLR.rmse.toFixed(2)} sub="units" />
          </div>
        </div>
      </header>

      {/* EDA */}
      <Section eyebrow="01 · Exploratory analysis" title="How each channel relates to sales">
        <div className="grid gap-6 lg:grid-cols-3">
          <ScatterWithFit xKey="tv" xLabel="TV" color={CORAL} />
          <ScatterWithFit xKey="radio" xLabel="Radio" color={TEAL} />
          <ScatterWithFit xKey="newspaper" xLabel="Newspaper" color={GOLD} />
        </div>
        <div className="mt-6">
          <h3 className="mb-3 text-lg font-semibold text-foreground">Correlation matrix</h3>
          <CorrelationHeatmap />
        </div>
      </Section>

      {/* SIMPLE LR */}
      <Section eyebrow="02 · Simple linear regression" title="Sales ~ TV">
        <div className="grid gap-6 lg:grid-cols-[2fr_1fr]">
          <ScatterWithFit xKey="tv" xLabel="TV" color={CORAL} />
          <div className="space-y-4">
            <div className="rounded-xl border border-border bg-card p-6">
              <div className="text-xs uppercase tracking-wider text-muted-foreground">
                Fitted equation
              </div>
              <div className="mt-3 font-mono text-lg text-foreground">
                Sales = {tvLR.intercept.toFixed(3)} + {tvLR.slope.toFixed(4)} · TV
              </div>
              <p className="mt-3 text-sm text-muted-foreground">
                Every additional <strong>$1,000</strong> in TV spend is associated
                with roughly{" "}
                <strong>{(tvLR.slope * 1000).toFixed(0)} more units</strong> sold.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Stat label="R²" value={tvLR.r2.toFixed(3)} />
              <Stat label="RMSE" value={tvLR.rmse.toFixed(2)} />
            </div>
          </div>
        </div>
      </Section>

      {/* MULTIPLE LR */}
      <Section eyebrow="03 · Multiple regression" title="Adding Radio and Newspaper">
        <div className="grid gap-6 lg:grid-cols-[1fr_1fr]">
          <CoefficientsChart />
          <div className="rounded-xl border border-border bg-card p-6">
            <h3 className="text-lg font-semibold text-foreground">What the model says</h3>
            <ul className="mt-4 space-y-3 text-sm text-foreground">
              <li className="flex gap-3">
                <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full" style={{ background: TEAL }} />
                <span>
                  <strong>Radio is the most efficient channel per dollar</strong> —
                  ~189 extra units per $1k.
                </span>
              </li>
              <li className="flex gap-3">
                <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full" style={{ background: CORAL }} />
                <span>
                  <strong>TV remains a solid driver</strong> at ~46 units per $1k,
                  with the largest absolute budget.
                </span>
              </li>
              <li className="flex gap-3">
                <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full" style={{ background: GOLD }} />
                <span>
                  <strong>Newspaper effect is ~zero</strong> once TV and Radio are
                  accounted for — reallocate that budget.
                </span>
              </li>
            </ul>
            <div className="mt-6 rounded-lg bg-muted p-4 font-mono text-sm">
              Sales = {multipleLR.intercept} + {multipleLR.tv}·TV +{" "}
              {multipleLR.radio}·Radio + ({multipleLR.newspaper})·News
            </div>
          </div>
        </div>
      </Section>

      {/* INTERACTIVE PREDICTOR */}
      <Section eyebrow="04 · Try it" title="Predict sales from your budget">
        <Predictor />
      </Section>

      <footer className="border-t border-border py-10">
        <div className="mx-auto max-w-6xl px-6 text-sm text-muted-foreground">
          Built with TanStack Start, Recharts, and an ordinary least-squares
          regression on the ISLR Advertising dataset ({ADVERTISING.length} markets).
        </div>
      </footer>
    </div>
  );
}

// keep import used
void tv;
void sales;
