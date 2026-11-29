// Hand-rolled canvas charts: a donut for spending by category and grouped bars
// for income vs spending. No library, so the first load stays small.

import { moneyWhole } from './format.js';

// Fit a canvas to its CSS box and scale for sharp screens.
function setupCanvas(canvas) {
  const dpr = window.devicePixelRatio || 1;
  const rect = canvas.getBoundingClientRect();
  const width = Math.max(1, Math.round(rect.width));
  const height = Math.max(1, Math.round(rect.height));
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { ctx, width, height };
}

// Donut of spending by category. slices: [{label, value, color}].
// The hole carries the total, so the figure reads even without the legend.
export function drawDonut(canvas, slices) {
  const { ctx, width, height } = setupCanvas(canvas);
  const total = slices.reduce((s, x) => s + x.value, 0);
  const cx = width / 2;
  const cy = height / 2;
  const outer = Math.min(width, height) / 2 - 6;
  const inner = outer * 0.62;
  ctx.clearRect(0, 0, width, height);
  if (total <= 0) {
    ctx.beginPath();
    ctx.arc(cx, cy, outer, 0, Math.PI * 2);
    ctx.fillStyle = '#e6e2d6';
    ctx.fill();
    return;
  }
  let angle = -Math.PI / 2;
  for (const slice of slices) {
    const sweep = (slice.value / total) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, outer, angle, angle + sweep);
    ctx.closePath();
    ctx.fillStyle = slice.color;
    ctx.fill();
    angle += sweep;
  }
  ctx.globalCompositeOperation = 'destination-out';
  ctx.beginPath();
  ctx.arc(cx, cy, inner, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = '#22312a';
  ctx.font = '700 22px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(moneyWhole(total), cx, cy - 9);
  ctx.fillStyle = '#6b7280';
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillText('spent in November', cx, cy + 13);
}

// Grouped bars: income (green) vs spending (terracotta) for each month.
// months: [{label, income, spent}].
export function drawMonthBars(canvas, months) {
  const { ctx, width, height } = setupCanvas(canvas);
  ctx.clearRect(0, 0, width, height);
  const padLeft = 44;
  const padRight = 8;
  const padTop = 12;
  const padBottom = 26;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;
  const max = Math.max(...months.flatMap((m) => [m.income, m.spent]), 1);
  const top = Math.ceil(max / 2000) * 2000;

  ctx.strokeStyle = '#e6e2d6';
  ctx.fillStyle = '#6b7280';
  ctx.font = '11px system-ui, sans-serif';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  for (let i = 0; i <= 4; i += 1) {
    const y = padTop + (plotH * i) / 4;
    const value = top - (top * i) / 4;
    ctx.beginPath();
    ctx.moveTo(padLeft, y);
    ctx.lineTo(width - padRight, y);
    ctx.stroke();
    ctx.fillText(`$${Math.round(value / 1000)}k`, padLeft - 6, y);
  }

  const groupW = plotW / months.length;
  const barW = Math.min(22, (groupW - 18) / 2);
  months.forEach((m, i) => {
    const gx = padLeft + groupW * i + groupW / 2;
    const incomeH = (m.income / top) * plotH;
    const spentH = (m.spent / top) * plotH;
    ctx.fillStyle = '#2f6b4f';
    ctx.fillRect(gx - barW - 2, padTop + plotH - incomeH, barW, incomeH);
    ctx.fillStyle = '#c96f4a';
    ctx.fillRect(gx + 2, padTop + plotH - spentH, barW, spentH);
    ctx.fillStyle = '#22312a';
    ctx.font = '12px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText(m.label, gx, padTop + plotH + 8);
  });
}
