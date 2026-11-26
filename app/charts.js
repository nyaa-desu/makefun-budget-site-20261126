// Hearth Ledger — charts drawn on plain canvas, no library.
//
// Two charts, both drawn from the site's own data:
//   drawSpendBars — six months of spending against one dashed pay line.
//   drawPlanDonut — where the plan puts every dollar: needs / wants / savings.

const INK = '#26221c';
const MUTED = '#8a8175';
const GREEN = '#1e4d3a';
const GREEN_SOFT = '#4c7a63';
const AMBER = '#b45309';
const GRID = '#e9e1d2';

function setupCanvas(canvas) {
  const dpr = window.devicePixelRatio || 1;
  const width = canvas.clientWidth || 560;
  const height = canvas.clientHeight || 260;
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { ctx, width, height };
}

export function drawSpendBars(canvas, months, payLine) {
  const { ctx, width, height } = setupCanvas(canvas);
  const padL = 44;
  const padR = 10;
  const padT = 26;
  const padB = 28;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;
  const maxV = Math.max(payLine, ...months.map((m) => m.spent)) * 1.08;

  const y = (v) => padT + plotH - (v / maxV) * plotH;
  const barW = Math.min(52, (plotW / months.length) * 0.52);
  const step = plotW / months.length;

  ctx.clearRect(0, 0, width, height);
  ctx.font = '12px -apple-system, "Segoe UI", Roboto, sans-serif';
  ctx.textBaseline = 'middle';

  // Gridlines and y labels.
  ctx.strokeStyle = GRID;
  ctx.fillStyle = MUTED;
  ctx.lineWidth = 1;
  for (let i = 0; i <= 4; i++) {
    const v = (maxV / 4) * i;
    const yy = y(v);
    ctx.beginPath();
    ctx.moveTo(padL, yy);
    ctx.lineTo(width - padR, yy);
    ctx.stroke();
    ctx.textAlign = 'right';
    ctx.fillText(`$${(v / 1000).toFixed(1)}k`, padL - 8, yy);
  }

  // Bars: this month in deep green, the rest in soft green.
  months.forEach((m, i) => {
    const cx = padL + step * i + step / 2;
    const top = y(m.spent);
    ctx.fillStyle = i === months.length - 1 ? GREEN : GREEN_SOFT;
    ctx.beginPath();
    ctx.roundRect(cx - barW / 2, top, barW, padT + plotH - top, [4, 4, 0, 0]);
    ctx.fill();
    ctx.fillStyle = INK;
    ctx.textAlign = 'center';
    ctx.font = '600 12px -apple-system, "Segoe UI", Roboto, sans-serif';
    ctx.fillText(`$${m.spent.toLocaleString('en-US')}`, cx, top - 10);
    ctx.font = '12px -apple-system, "Segoe UI", Roboto, sans-serif';
    ctx.fillStyle = MUTED;
    ctx.fillText(m.label, cx, height - 12);
  });

  // One dashed amber line across the chart: the pay line. Its label sits at
  // the right end, above the line, where the November bar leaves it clear.
  ctx.strokeStyle = AMBER;
  ctx.lineWidth = 2;
  ctx.setLineDash([7, 5]);
  ctx.beginPath();
  ctx.moveTo(padL, y(payLine));
  ctx.lineTo(width - padR, y(payLine));
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = AMBER;
  ctx.font = '600 12px -apple-system, "Segoe UI", Roboto, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(`Pay $${(payLine / 1000).toFixed(1)}k`, width - padR, y(payLine) - 11);
}

export function drawPlanDonut(canvas, segments) {
  const { ctx, width, height } = setupCanvas(canvas);
  const cx = width / 2;
  const cy = height / 2;
  const radius = Math.min(width, height) / 2 - 14;
  const inner = radius * 0.62;
  const total = segments.reduce((sum, s) => sum + s.value, 0) || 1;

  ctx.clearRect(0, 0, width, height);
  let start = -Math.PI / 2;
  for (const s of segments) {
    const sweep = (s.value / total) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, radius, start, start + sweep);
    ctx.closePath();
    ctx.fillStyle = s.color;
    ctx.fill();
    start += sweep;
  }
  // Punch the hole: the centre carries the assigned total.
  ctx.globalCompositeOperation = 'destination-out';
  ctx.beginPath();
  ctx.arc(cx, cy, inner, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalCompositeOperation = 'source-over';

  ctx.fillStyle = INK;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '700 21px Georgia, "Times New Roman", serif';
  ctx.fillText(`$${total.toLocaleString('en-US')}`, cx, cy - 11);
  ctx.fillStyle = MUTED;
  ctx.font = '12px -apple-system, "Segoe UI", Roboto, sans-serif';
  ctx.fillText('assigned', cx, cy + 12);
}
