// ==================== CHART ENGINE ====================
// Pure Canvas-based charts with animations

class ChartEngine {
  constructor(canvasId, options = {}) {
    this.canvas = document.getElementById(canvasId);
    if (!this.canvas) return;
    this.ctx = this.canvas.getContext('2d');
    this.options = options;
    this.animProgress = 0;
    this.animId = null;
    this.resize();
    window.addEventListener('resize', () => this.resize());
  }

  resize() {
    if (!this.canvas) return;
    const parent = this.canvas.parentElement;
    this.canvas.width = parent.offsetWidth;
    this.canvas.height = parent.offsetHeight || 280;
    if (this.lastDrawFn) this.lastDrawFn();
  }

  get colors() {
    const style = getComputedStyle(document.documentElement);
    return {
      accent: style.getPropertyValue('--accent').trim() || '#e63946',
      green: style.getPropertyValue('--green').trim() || '#06d6a0',
      blue: style.getPropertyValue('--blue').trim() || '#4361ee',
      gold: style.getPropertyValue('--gold').trim() || '#f4a261',
      orange: style.getPropertyValue('--orange').trim() || '#fb8500',
      text: style.getPropertyValue('--text-muted').trim() || '#4a5568',
      border: style.getPropertyValue('--border').trim() || '#252d3d',
      bg: style.getPropertyValue('--bg-card').trim() || '#161b27',
      textPrimary: style.getPropertyValue('--text-secondary').trim() || '#8a96aa',
    };
  }

  startAnimation(drawFn) {
    this.lastDrawFn = drawFn;
    if (this.animId) cancelAnimationFrame(this.animId);
    this.animProgress = 0;
    const duration = 1000;
    const startTime = Date.now();
    const animate = () => {
      const elapsed = Date.now() - startTime;
      this.animProgress = Math.min(elapsed / duration, 1);
      this.animProgress = this.easeOutCubic(this.animProgress);
      drawFn();
      if (this.animProgress < 1) this.animId = requestAnimationFrame(animate);
    };
    requestAnimationFrame(animate);
  }

  easeOutCubic(t) { return 1 - Math.pow(1 - t, 3); }
  easeInOutQuad(t) { return t < 0.5 ? 2*t*t : -1+(4-2*t)*t; }

  // Line/Area Chart
  drawLineChart(data, options = {}) {
    const { ctx, canvas } = this;
    const { width, height } = canvas;
    const padL = 60, padR = 20, padT = 20, padB = 40;
    const chartW = width - padL - padR;
    const chartH = height - padT - padB;
    const c = this.colors;

    const maxVal = Math.max(...data.map(d => d.value)) * 1.15 || 1;
    const minVal = 0;

    ctx.clearRect(0, 0, width, height);

    // Grid lines
    const gridLines = 5;
    ctx.strokeStyle = c.border;
    ctx.lineWidth = 0.5;
    ctx.setLineDash([4, 4]);
    for (let i = 0; i <= gridLines; i++) {
      const y = padT + (chartH / gridLines) * i;
      ctx.beginPath();
      ctx.moveTo(padL, y);
      ctx.lineTo(padL + chartW, y);
      ctx.stroke();
      // Y labels
      const val = maxVal - (maxVal / gridLines) * i;
      ctx.fillStyle = c.text;
      ctx.font = '10px Inter, sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(options.formatY ? options.formatY(val) : Math.floor(val).toLocaleString(), padL - 8, y + 4);
    }
    ctx.setLineDash([]);

    // X labels
    const step = Math.max(1, Math.floor(data.length / 8));
    data.forEach((d, i) => {
      if (i % step === 0 || i === data.length - 1) {
        const x = padL + (i / (data.length - 1)) * chartW;
        ctx.fillStyle = c.text;
        ctx.font = '10px Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(d.label, x, height - 8);
      }
    });

    // Draw animated line
    const p = this.animProgress;
    const pointsToDraw = Math.ceil(p * data.length);
    const points = data.slice(0, pointsToDraw).map((d, i) => ({
      x: padL + (i / (data.length - 1)) * chartW,
      y: padT + chartH - ((d.value - minVal) / (maxVal - minVal)) * chartH
    }));

    if (points.length < 2) return;

    // Area gradient
    const gradient = ctx.createLinearGradient(0, padT, 0, padT + chartH);
    gradient.addColorStop(0, (options.color || c.accent) + '33');
    gradient.addColorStop(1, (options.color || c.accent) + '00');

    ctx.beginPath();
    ctx.moveTo(points[0].x, padT + chartH);
    ctx.lineTo(points[0].x, points[0].y);
    for (let i = 1; i < points.length; i++) {
      const cp1x = points[i-1].x + (points[i].x - points[i-1].x) * 0.4;
      const cp2x = points[i].x - (points[i].x - points[i-1].x) * 0.4;
      ctx.bezierCurveTo(cp1x, points[i-1].y, cp2x, points[i].y, points[i].x, points[i].y);
    }
    ctx.lineTo(points[points.length-1].x, padT + chartH);
    ctx.closePath();
    ctx.fillStyle = gradient;
    ctx.fill();

    // Line
    ctx.beginPath();
    ctx.moveTo(points[0].x, points[0].y);
    for (let i = 1; i < points.length; i++) {
      const cp1x = points[i-1].x + (points[i].x - points[i-1].x) * 0.4;
      const cp2x = points[i].x - (points[i].x - points[i-1].x) * 0.4;
      ctx.bezierCurveTo(cp1x, points[i-1].y, cp2x, points[i].y, points[i].x, points[i].y);
    }
    ctx.strokeStyle = options.color || c.accent;
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Dots
    if (p === 1) {
      points.forEach((pt, i) => {
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 4, 0, Math.PI * 2);
        ctx.fillStyle = options.color || c.accent;
        ctx.fill();
        ctx.strokeStyle = c.bg;
        ctx.lineWidth = 2;
        ctx.stroke();
      });
    }
  }

  // Bar Chart
  drawBarChart(data, options = {}) {
    const { ctx, canvas } = this;
    const { width, height } = canvas;
    const padL = 60, padR = 20, padT = 20, padB = 40;
    const chartW = width - padL - padR;
    const chartH = height - padT - padB;
    const c = this.colors;
    const p = this.animProgress;

    const maxVal = Math.max(...data.map(d => d.value)) * 1.15 || 1;

    ctx.clearRect(0, 0, width, height);

    // Grid lines
    ctx.strokeStyle = c.border;
    ctx.lineWidth = 0.5;
    ctx.setLineDash([4, 4]);
    for (let i = 0; i <= 5; i++) {
      const y = padT + (chartH / 5) * i;
      ctx.beginPath();
      ctx.moveTo(padL, y);
      ctx.lineTo(padL + chartW, y);
      ctx.stroke();
      const val = maxVal - (maxVal / 5) * i;
      ctx.fillStyle = c.text;
      ctx.font = '10px Inter, sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(options.formatY ? options.formatY(val) : Math.floor(val), padL - 8, y + 4);
    }
    ctx.setLineDash([]);

    const barCount = data.length;
    const barW = (chartW / barCount) * 0.6;
    const gap = (chartW / barCount) * 0.4;

    data.forEach((d, i) => {
      const barH = ((d.value / maxVal) * chartH) * p;
      const x = padL + (i / barCount) * chartW + gap / 2;
      const y = padT + chartH - barH;

      // Bar gradient
      const grad = ctx.createLinearGradient(0, y, 0, padT + chartH);
      const col = Array.isArray(options.colors) ? options.colors[i % options.colors.length] : (options.color || c.accent);
      grad.addColorStop(0, col);
      grad.addColorStop(1, col + '66');

      ctx.beginPath();
      ctx.roundRect(x, y, barW, barH, [4, 4, 0, 0]);
      ctx.fillStyle = grad;
      ctx.fill();

      // Label
      ctx.fillStyle = c.text;
      ctx.font = '10px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(d.label, x + barW / 2, height - 8);

      // Value on top
      if (p === 1) {
        ctx.fillStyle = c.textPrimary;
        ctx.font = '9px Inter, sans-serif';
        ctx.fillText(options.formatY ? options.formatY(d.value) : d.value, x + barW / 2, y - 5);
      }
    });
  }

  // Donut Chart
  drawDonutChart(data, options = {}) {
    const { ctx, canvas } = this;
    const { width, height } = canvas;
    const c = this.colors;
    const p = this.animProgress;

    const cx = width / 2, cy = height / 2;
    const maxRadius = Math.min(cx, cy);
    const radius = Math.max(maxRadius - 20, 10); // Ensure radius is never negative or too small
    const innerR = Math.max(radius * 0.6, 5); // Ensure inner radius is also valid

    ctx.clearRect(0, 0, width, height);

    if (radius <= 0 || !data || data.length === 0) return; // Safety check

    const total = data.reduce((s, d) => s + d.value, 0);
    const defaultColors = [c.accent, c.green, c.blue, c.gold, c.orange, '#9b5de5', '#00b4d8', '#f72585'];
    let startAngle = -Math.PI / 2;

    data.forEach((d, i) => {
      const slice = (d.value / total) * Math.PI * 2 * p;
      const color = d.color || defaultColors[i % defaultColors.length];

      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, radius, startAngle, startAngle + slice);
      ctx.closePath();
      ctx.fillStyle = color;
      ctx.fill();
      ctx.strokeStyle = c.bg;
      ctx.lineWidth = 2;
      ctx.stroke();

      startAngle += slice;
    });

    // Inner circle
    ctx.beginPath();
    ctx.arc(cx, cy, innerR, 0, Math.PI * 2);
    ctx.fillStyle = c.bg;
    ctx.fill();

    // Center text
    if (p === 1 && radius > 20) {
      ctx.fillStyle = c.textPrimary;
      ctx.font = `bold ${Math.floor(radius * 0.25)}px Rajdhani, sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText(options.centerText || total.toLocaleString(), cx, cy + 4);
      ctx.fillStyle = c.text;
      ctx.font = `${Math.floor(radius * 0.12)}px Inter, sans-serif`;
      ctx.fillText(options.centerLabel || 'Total', cx, cy + radius * 0.25);
    }
  }

  // Multi-line chart
  drawMultiLine(datasets, options = {}) {
    const { ctx, canvas } = this;
    const { width, height } = canvas;
    const padL = 60, padR = 20, padT = 20, padB = 40;
    const chartW = width - padL - padR;
    const chartH = height - padT - padB;
    const c = this.colors;
    const p = this.animProgress;

    const allVals = datasets.flatMap(ds => ds.data.map(d => d.value));
    const maxVal = Math.max(...allVals) * 1.15 || 1;
    const labels = datasets[0].data.map(d => d.label);

    ctx.clearRect(0, 0, width, height);

    // Grid
    ctx.strokeStyle = c.border;
    ctx.lineWidth = 0.5;
    ctx.setLineDash([4, 4]);
    for (let i = 0; i <= 5; i++) {
      const y = padT + (chartH / 5) * i;
      ctx.beginPath();
      ctx.moveTo(padL, y);
      ctx.lineTo(padL + chartW, y);
      ctx.stroke();
      const val = maxVal - (maxVal / 5) * i;
      ctx.fillStyle = c.text;
      ctx.font = '10px Inter, sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(options.formatY ? options.formatY(val) : Math.floor(val), padL - 8, y + 4);
    }
    ctx.setLineDash([]);

    // X Labels
    const step = Math.max(1, Math.floor(labels.length / 8));
    labels.forEach((lbl, i) => {
      if (i % step === 0) {
        const x = padL + (i / (labels.length - 1)) * chartW;
        ctx.fillStyle = c.text;
        ctx.font = '10px Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(lbl, x, height - 8);
      }
    });

    // Lines
    datasets.forEach((ds, di) => {
      const n = Math.ceil(p * ds.data.length);
      const pts = ds.data.slice(0, n).map((d, i) => ({
        x: padL + (i / (ds.data.length - 1)) * chartW,
        y: padT + chartH - (d.value / maxVal) * chartH
      }));
      if (pts.length < 2) return;

      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) {
        const cpx = (pts[i-1].x + pts[i].x) / 2;
        ctx.bezierCurveTo(cpx, pts[i-1].y, cpx, pts[i].y, pts[i].x, pts[i].y);
      }
      ctx.strokeStyle = ds.color;
      ctx.lineWidth = 2;
      ctx.stroke();

      if (p === 1) {
        pts.forEach(pt => {
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, 3, 0, Math.PI * 2);
          ctx.fillStyle = ds.color;
          ctx.fill();
        });
      }
    });
  }
}

// Global chart instances
const charts = {};

function createChart(id, type, data, options = {}) {
  const engine = new ChartEngine(id, options);
  if (!engine.canvas) return null;
  charts[id] = engine;

  const drawFn = () => {
    if (type === 'line') engine.drawLineChart(data, options);
    else if (type === 'bar') engine.drawBarChart(data, options);
    else if (type === 'donut') engine.drawDonutChart(data, options);
    else if (type === 'multiline') engine.drawMultiLine(data, options);
  };

  engine.startAnimation(drawFn);

  // Theme change observer
  const observer = new MutationObserver(() => {
    if (engine.animProgress >= 1) drawFn();
  });
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

  return engine;
}
