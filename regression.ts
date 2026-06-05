import { ADVERTISING } from "./advertising-data";

export type Row = (typeof ADVERTISING)[number];

const mean = (a: number[]) => a.reduce((s, x) => s + x, 0) / a.length;

export function simpleLR(xs: number[], ys: number[]) {
  const mx = mean(xs);
  const my = mean(ys);
  let num = 0;
  let den = 0;
  for (let i = 0; i < xs.length; i++) {
    num += (xs[i] - mx) * (ys[i] - my);
    den += (xs[i] - mx) ** 2;
  }
  const slope = num / den;
  const intercept = my - slope * mx;
  let ssRes = 0;
  let ssTot = 0;
  for (let i = 0; i < xs.length; i++) {
    const yhat = intercept + slope * xs[i];
    ssRes += (ys[i] - yhat) ** 2;
    ssTot += (ys[i] - my) ** 2;
  }
  const r2 = 1 - ssRes / ssTot;
  const rmse = Math.sqrt(ssRes / xs.length);
  return { slope, intercept, r2, rmse };
}

export function pearson(xs: number[], ys: number[]) {
  const mx = mean(xs);
  const my = mean(ys);
  let num = 0;
  let dx = 0;
  let dy = 0;
  for (let i = 0; i < xs.length; i++) {
    num += (xs[i] - mx) * (ys[i] - my);
    dx += (xs[i] - mx) ** 2;
    dy += (ys[i] - my) ** 2;
  }
  return num / Math.sqrt(dx * dy);
}

export const tv = ADVERTISING.map((r) => r.tv);
export const radio = ADVERTISING.map((r) => r.radio);
export const newspaper = ADVERTISING.map((r) => r.newspaper);
export const sales = ADVERTISING.map((r) => r.sales);

export const tvLR = simpleLR(tv, sales);

// Pre-computed multiple regression coefficients (OLS on TV+Radio+Newspaper)
// from the earlier statsmodels analysis on this exact dataset.
export const multipleLR = {
  intercept: 2.939,
  tv: 0.0458,
  radio: 0.1885,
  newspaper: -0.001,
  r2: 0.897,
  rmse: 1.78,
};

export const correlations = {
  tv_sales: pearson(tv, sales),
  radio_sales: pearson(radio, sales),
  newspaper_sales: pearson(newspaper, sales),
  tv_radio: pearson(tv, radio),
  tv_newspaper: pearson(tv, newspaper),
  radio_newspaper: pearson(radio, newspaper),
};
