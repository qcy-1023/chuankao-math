/* 真题里向量、数列、三角形、概率的图。坐标轴、字体和颜色跟圆锥曲线画布一致。 */
(function (root) {
  const PAPER = "#fbf7f0";
  const GRID = "#eadfce";
  const AXIS = "#3e3a34";
  const INK = "#1c1915";
  const MUTED = "#8d8376";
  const NAVY = "#1e3a5f";
  const RED = "#9c2b2b";
  const GOLD = "#8a6a32";
  const HALO = "rgba(251,247,240,0.92)";
  const FONT = "15px Palatino Linotype, Songti SC, SimSun, WenQuanYi Micro Hei, serif";
  const FONT_SM = "12px Palatino Linotype, Songti SC, SimSun, WenQuanYi Micro Hei, serif";
  const FONT_LG = "16px Palatino Linotype, Songti SC, SimSun, WenQuanYi Micro Hei, serif";
  const SUBS = {
    "₀": "0", "₁": "1", "₂": "2", "₃": "3", "₄": "4", "₅": "5", "₆": "6", "₇": "7", "₈": "8", "₉": "9",
    "ₙ": "n", "ₖ": "k", "ₓ": "x",
  };

  function M() { return root.ChuanMath; }

  function resize(canvas) {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(10, rect.width);
    const h = Math.max(10, rect.height);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.font = FONT;
    ctx.textBaseline = "alphabetic";
    ctx.textAlign = "left";
    return { ctx, w, h };
  }

  function num(v) {
    if (typeof v === "number") return v;
    return M().parseExpr(String(v));
  }

  function plain(v) {
    const text = typeof v === "string" ? v : M().plainNum(v);
    return String(text).replace(/-/g, "−");
  }

  function allowSet(view) {
    if (!view || !view.show) return null;
    return new Set(view.show);
  }

  function on(allow, id) {
    return !allow || allow.has(id);
  }

  function niceStep(span) {
    const raw = Math.abs(span) / 8;
    if (!(raw > 0)) return 1;
    const pow = 10 ** Math.floor(Math.log10(raw));
    const n = raw / pow;
    const f = n < 1.5 ? 1 : n < 3.5 ? 2 : n < 7.5 ? 5 : 10;
    return f * pow;
  }

  function ink(ctx, text, x, y, color, font) {
    ctx.font = font || FONT;
    ctx.lineWidth = 3;
    ctx.lineJoin = "round";
    ctx.strokeStyle = HALO;
    ctx.strokeText(text, x, y);
    ctx.fillStyle = color || INK;
    ctx.fillText(text, x, y);
  }

  function drawRich(ctx, text, x, y, color, font) {
    const size = font || FONT;
    ctx.font = size;
    ctx.textAlign = "left";
    let cursor = x;
    const raw = String(text);
    for (let i = 0; i < raw.length; i += 1) {
      const sub = SUBS[raw[i]];
      if (sub) {
        ctx.font = "11px Palatino Linotype, Songti SC, SimSun, WenQuanYi Micro Hei, serif";
        ink(ctx, sub, cursor, y + 5, color, ctx.font);
        cursor += ctx.measureText(sub).width + 1;
        ctx.font = size;
      } else {
        ink(ctx, raw[i], cursor, y, color, size);
        cursor += ctx.measureText(raw[i]).width;
      }
    }
    return cursor - x;
  }

  function richWidth(ctx, text, font) {
    ctx.font = font || FONT;
    let width = 0;
    const raw = String(text);
    for (let i = 0; i < raw.length; i += 1) {
      if (SUBS[raw[i]]) {
        ctx.font = "11px Palatino Linotype, Songti SC, SimSun, WenQuanYi Micro Hei, serif";
        width += ctx.measureText(SUBS[raw[i]]).width + 1;
        ctx.font = font || FONT;
      } else width += ctx.measureText(raw[i]).width;
    }
    return width;
  }

  function mapper(bounds, w, h, pad) {
    const dx = Math.max(bounds.maxX - bounds.minX, 1e-6);
    const dy = Math.max(bounds.maxY - bounds.minY, 1e-6);
    const scale = Math.min((w - 2 * pad) / dx, (h - 2 * pad) / dy);
    const left = (w - dx * scale) / 2;
    const top = (h - dy * scale) / 2;
    return function S(x, y) {
      return {
        x: left + (x - bounds.minX) * scale,
        y: top + (bounds.maxY - y) * scale,
      };
    };
  }

  function drawAxes(ctx, S, bounds, originText) {
    const span = Math.max(bounds.maxX - bounds.minX, bounds.maxY - bounds.minY);
    const step = niceStep(span);
    ctx.save();
    ctx.lineWidth = 1;
    ctx.strokeStyle = GRID;
    ctx.beginPath();
    for (let x = Math.ceil(bounds.minX / step) * step; x <= bounds.maxX + 1e-6; x += step) {
      const a = S(x, bounds.minY);
      const b = S(x, bounds.maxY);
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
    }
    for (let y = Math.ceil(bounds.minY / step) * step; y <= bounds.maxY + 1e-6; y += step) {
      const a = S(bounds.minX, y);
      const b = S(bounds.maxX, y);
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
    }
    ctx.stroke();
    ctx.font = FONT_SM;
    ctx.fillStyle = MUTED;
    const y0 = bounds.minY <= 0 && bounds.maxY >= 0;
    const x0 = bounds.minX <= 0 && bounds.maxX >= 0;
    if (y0) {
      for (let x = Math.ceil(bounds.minX / step) * step; x <= bounds.maxX - step * 0.35; x += step) {
        if (Math.abs(x) < 1e-8 || x < bounds.minX + step * 0.25) continue;
        const p = S(x, 0);
        ctx.fillText(plain(x), p.x - 8, p.y + 14);
      }
    }
    if (x0) {
      for (let y = Math.ceil(bounds.minY / step) * step; y <= bounds.maxY - step * 0.35; y += step) {
        if (Math.abs(y) < 1e-8 || y < bounds.minY + step * 0.25) continue;
        const p = S(0, y);
        ctx.fillText(plain(y), p.x + 6, p.y + 4);
      }
    }
    ctx.strokeStyle = AXIS;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    if (y0) {
      const a = S(bounds.minX, 0);
      const b = S(bounds.maxX, 0);
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
    }
    if (x0) {
      const a = S(0, bounds.minY);
      const b = S(0, bounds.maxY);
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
    }
    ctx.stroke();
    ctx.font = FONT_LG;
    ctx.fillStyle = INK;
    if (y0) {
      const b = S(bounds.maxX, 0);
      ctx.fillText("x", b.x - 14, b.y - 8);
    }
    if (x0) {
      const t = S(0, bounds.maxY);
      ctx.fillText("y", t.x + 8, t.y + 16);
    }
    if (x0 && y0) {
      const o = S(0, 0);
      ctx.fillText(originText || "O", o.x - (originText && originText.length > 1 ? 46 : 14), o.y + 16);
    }
    ctx.restore();
  }

  function arrow(ctx, S, x0, y0, x1, y1, color, width) {
    const p = S(x0, y0);
    const q = S(x1, y1);
    const ang = Math.atan2(q.y - p.y, q.x - p.x);
    const head = 12;
    ctx.save();
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = width;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
    ctx.lineTo(q.x, q.y);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(q.x, q.y);
    ctx.lineTo(q.x - head * Math.cos(ang - 0.42), q.y - head * Math.sin(ang - 0.42));
    ctx.lineTo(q.x - head * Math.cos(ang + 0.42), q.y - head * Math.sin(ang + 0.42));
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    return { p, q, ang };
  }

  function dot(ctx, S, x, y, color, r) {
    const p = S(x, y);
    ctx.beginPath();
    ctx.fillStyle = color;
    ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
    ctx.fill();
    return p;
  }

  function screenDir(S, x, y, dx, dy) {
    const a = S(x, y);
    const b = S(x + dx, y + dy);
    const len = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    return { x: (b.x - a.x) / len, y: (b.y - a.y) / len };
  }

  function drawNotes(ctx, w, h, notes) {
    if (!notes.length) return;
    ctx.font = FONT;
    const width = Math.max(...notes.map((note) => richWidth(ctx, note.text))) + 28;
    const height = 14 + notes.length * 22;
    const x = 14;
    const y = h - height - 14;
    ctx.save();
    ctx.fillStyle = "rgba(255,253,248,0.94)";
    ctx.strokeStyle = "#d9cbb6";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.rect(x, y, width, height);
    ctx.fill();
    ctx.stroke();
    notes.forEach((note, i) => {
      const color = note.role === "result" ? RED : INK;
      drawRich(ctx, note.text, x + 12, y + 22 + i * 22, color);
    });
    ctx.restore();
  }

  function drawVector(ctx, w, h, spec, view) {
    const allow = allowSet(view);
    // 步骤可以给某个标签加像素偏移 [dx, dy]，把挤在一起的标签分开；没写就不偏移。
    const shift = (view && view.labelShift) || {};
    const off = (key) => (Array.isArray(shift[key]) ? shift[key] : [0, 0]);
    const vectors = (spec.vectors || []).filter((item) => on(allow, item.id)).map((item) => ({
      item,
      from: [num(item.from[0]), num(item.from[1])],
      to: [num(item.to[0]), num(item.to[1])],
    }));
    const byId = {};
    vectors.forEach((entry) => { byId[entry.item.id] = entry; });
    const pts = [[0, 0]];
    vectors.forEach((entry) => { pts.push(entry.from, entry.to); });
    let minX = 0;
    let maxX = 0;
    let minY = 0;
    let maxY = 0;
    pts.forEach(([x, y]) => {
      minX = Math.min(minX, x);
      maxX = Math.max(maxX, x);
      minY = Math.min(minY, y);
      maxY = Math.max(maxY, y);
    });
    const pad = Math.max(maxX - minX, maxY - minY, 1) * 0.34 + 0.45;
    const bounds = { minX: minX - pad, maxX: maxX + pad, minY: minY - pad * 0.85, maxY: maxY + pad };
    const S = mapper(bounds, w, h, 28);
    drawAxes(ctx, S, bounds, "起点 O");

    (spec.angles || []).filter((item) => on(allow, item.id)).forEach((item) => {
      const left = byId[item.a];
      const right = byId[item.b];
      if (!left || !right) return;
      const origin = left.from;
      const va = [left.to[0] - origin[0], left.to[1] - origin[1]];
      const vb = [right.to[0] - origin[0], right.to[1] - origin[1]];
      const color = item.role === "result" ? RED : GOLD;
      if (item.square) {
        const s = 0.22;
        const ua = unit(va);
        const ub = unit(vb);
        const p1 = [origin[0] + s * ua[0], origin[1] + s * ua[1]];
        const p2 = [origin[0] + s * (ua[0] + ub[0]), origin[1] + s * (ua[1] + ub[1])];
        const p3 = [origin[0] + s * ub[0], origin[1] + s * ub[1]];
        ctx.save();
        ctx.strokeStyle = color;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        [p1, p2, p3].forEach((point, index) => {
          const q = S(point[0], point[1]);
          if (index === 0) ctx.moveTo(q.x, q.y);
          else ctx.lineTo(q.x, q.y);
        });
        ctx.stroke();
        ctx.restore();
      } else {
        const a1 = Math.atan2(va[1], va[0]);
        const a2 = Math.atan2(vb[1], vb[0]);
        let delta = a2 - a1;
        while (delta <= -Math.PI) delta += Math.PI * 2;
        while (delta > Math.PI) delta -= Math.PI * 2;
        const radius = 0.38;
        ctx.save();
        ctx.strokeStyle = color;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        for (let i = 0; i <= 28; i += 1) {
          const t = a1 + delta * (i / 28);
          const q = S(origin[0] + radius * Math.cos(t), origin[1] + radius * Math.sin(t));
          if (i === 0) ctx.moveTo(q.x, q.y);
          else ctx.lineTo(q.x, q.y);
        }
        ctx.stroke();
        ctx.restore();
      }
      if (item.label) {
        const bis = unit([va[0] / (Math.hypot(va[0], va[1]) || 1) + vb[0] / (Math.hypot(vb[0], vb[1]) || 1),
          va[1] / (Math.hypot(va[0], va[1]) || 1) + vb[1] / (Math.hypot(vb[0], vb[1]) || 1)]);
        const spot = S(origin[0] + bis[0] * 0.92, origin[1] + bis[1] * 0.92);
        const shift = screenDir(S, origin[0], origin[1], -bis[1], bis[0]);
        const width = richWidth(ctx, item.label);
        const lo = off("angle:" + item.id);
        drawRich(ctx, item.label, spot.x + shift.x * 22 - width / 2 + lo[0], spot.y + shift.y * 22 + lo[1], color);
      }
    });

    vectors.forEach((entry) => {
      const color = entry.item.role === "result" ? RED : NAVY;
      arrow(ctx, S, entry.from[0], entry.from[1], entry.to[0], entry.to[1], color, entry.item.role === "result" ? 2.7 : 2.3);
      dot(ctx, S, entry.to[0], entry.to[1], color, 4.2);
      const dx = entry.to[0] - entry.from[0];
      const dy = entry.to[1] - entry.from[1];
      const along = unit([dx, dy]);
      const horiz = Math.abs(dy) < Math.abs(dx) * 0.55;
      const side = screenDir(S, entry.from[0], entry.from[1], -dy, dx);
      const nameT = entry.item.role === "result" ? 0.72 : 0.55;
      const nameAt = S(entry.from[0] + dx * nameT, entry.from[1] + dy * nameT);
      if (entry.item.name && !(entry.item.role === "result" && entry.item.tag)) {
        const width = richWidth(ctx, entry.item.name);
        const ny = horiz ? -18 : side.y * 18;
        const nx = horiz ? 0 : side.x * 18;
        const lo = off("name:" + entry.item.id);
        drawRich(ctx, entry.item.name, nameAt.x + nx - width / 2 + lo[0], nameAt.y + ny + lo[1], color);
      }
      if (entry.item.end) {
        const tip = S(entry.to[0] + along[0] * 0.28, entry.to[1] + along[1] * 0.28);
        const width = richWidth(ctx, entry.item.end);
        const ly = horiz ? -16 : side.y * 12;
        const lo = off("end:" + entry.item.id);
        drawRich(ctx, entry.item.end, tip.x - width / 2 + lo[0], tip.y + ly + lo[1], INK);
      }
      if (entry.item.tag) {
        const width = richWidth(ctx, entry.item.tag);
        const tagAt = S(entry.from[0] + dx * (horiz ? 0.78 : 0.62), entry.from[1] + dy * (horiz ? 0.78 : 0.62));
        const tx = horiz ? -width / 2 : -width - 10;
        const ty = horiz ? 22 : 4;
        const lo = off("tag:" + entry.item.id);
        drawRich(ctx, entry.item.tag, tagAt.x + tx + lo[0], tagAt.y + ty + lo[1], RED);
      }
    });

    const notes = (spec.notes || []).filter((item) => on(allow, item.id));
    drawNotes(ctx, w, h, notes);
  }

  function unit(v) {
    const len = Math.hypot(v[0], v[1]) || 1;
    return [v[0] / len, v[1] / len];
  }

  function patternText(values) {
    if (values.length < 3) return "";
    const d0 = values[1] - values[0];
    const arith = values.every((value, index) => index === 0 || Math.abs(value - values[0] - d0 * index) < 1e-6);
    if (arith) return "公差 " + plain(d0);
    if (values.some((value) => Math.abs(value) < 1e-9)) return "";
    const q = values[1] / values[0];
    const geo = values.every((value, index) => index === 0 || Math.abs(value / values[index - 1] - q) < 1e-6);
    if (geo) return "公比 " + plain(q);
    return "";
  }

  function drawBars(ctx, w, h, spec, view) {
    const series = (spec.series || []).find((item) => item.id === ((view && view.series) || spec.series[0].id)) || spec.series[0];
    const axis = series.axis || series.bars.map((bar) => bar.n);
    const byN = {};
    series.bars.forEach((bar) => { byN[bar.n] = bar; });
    const highlight = new Set((view && view.highlight) || series.highlight || []);
    const values = series.bars.map((bar) => num(bar.value != null ? bar.value : bar.label));
    let minY = Math.min(0, ...values);
    let maxY = Math.max(0, ...values);
    const guide = (view && view.guide) || series.guide;
    if (guide) {
      const gy = num(guide.y);
      minY = Math.min(minY, gy);
      maxY = Math.max(maxY, gy);
    }
    const span = (maxY - minY) || 1;
    minY -= span * 0.16;
    maxY += span * 0.22;
    const plot = { l: 56, r: w - 24, t: 42, b: h - 48 };
    function X(index) {
      return plot.l + ((plot.r - plot.l) * (index + 0.5)) / axis.length;
    }
    function Y(value) {
      return plot.t + ((maxY - value) / (maxY - minY)) * (plot.b - plot.t);
    }
    const slot = (plot.r - plot.l) / axis.length;
    const barW = Math.min(34, slot * 0.52);
    const y0 = Y(0);

    ctx.save();
    ctx.strokeStyle = GRID;
    ctx.lineWidth = 1;
    ctx.fillStyle = MUTED;
    ctx.font = FONT_SM;
    const yStep = niceStep(maxY - minY);
    ctx.beginPath();
    for (let y = Math.ceil(minY / yStep) * yStep; y <= maxY + 1e-6; y += yStep) {
      const py = Y(y);
      if (py < plot.t || py > plot.b) continue;
      ctx.moveTo(plot.l, py);
      ctx.lineTo(plot.r, py);
      if (Math.abs(y) > 1e-8) ctx.fillText(plain(y), 8, py + 4);
    }
    ctx.stroke();
    ctx.strokeStyle = AXIS;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(plot.l, plot.t);
    ctx.lineTo(plot.l, plot.b);
    ctx.moveTo(plot.l, y0);
    ctx.lineTo(plot.r, y0);
    ctx.stroke();
    ctx.font = FONT_LG;
    ctx.fillStyle = INK;
    ctx.fillText("n", plot.r - 8, plot.b + 34);

    axis.forEach((n, index) => {
      const x = X(index);
      ctx.font = FONT_SM;
      ctx.fillStyle = MUTED;
      const nText = String(n);
      ctx.fillText(nText, x - ctx.measureText(nText).width / 2, plot.b + 20);
      const bar = byN[n];
      if (!bar) return;
      const value = num(bar.value != null ? bar.value : bar.label);
      const y = Y(value);
      const top = Math.min(y, y0);
      const hot = highlight.has(n);
      ctx.globalAlpha = highlight.size && !hot ? 0.38 : 1;
      ctx.fillStyle = hot ? RED : NAVY;
      ctx.fillRect(x - barW / 2, top, barW, Math.max(Math.abs(y - y0), 1.5));
      ctx.globalAlpha = 1;
      const label = plain(bar.label);
      ctx.font = FONT_SM;
      const lw = ctx.measureText(label).width;
      const ly = value >= 0 ? top - 8 : top + Math.abs(y - y0) + 14;
      ink(ctx, label, x - lw / 2, Math.max(16, Math.min(h - 8, ly)), hot ? RED : INK, FONT_SM);
    });

    drawRich(ctx, series.name, plot.l + 8, 26, INK);
    const pattern = series.bars.length === axis.length ? patternText(axis.map((n) => num(byN[n].value != null ? byN[n].value : byN[n].label))) : "";
    if (pattern) {
      ctx.font = FONT;
      const pw = ctx.measureText(pattern).width;
      ink(ctx, pattern, plot.r - pw, 26, GOLD);
    }
    if (guide) {
      const gy = Y(num(guide.y));
      ctx.save();
      ctx.strokeStyle = GOLD;
      ctx.lineWidth = 1.3;
      ctx.setLineDash([7, 5]);
      ctx.beginPath();
      ctx.moveTo(plot.l, gy);
      ctx.lineTo(plot.r, gy);
      ctx.stroke();
      ctx.restore();
      const gl = plain(guide.label);
      ctx.font = FONT_SM;
      ink(ctx, gl, plot.l + 8, gy - 8, GOLD, FONT_SM);
    }
    ctx.restore();
  }

  function polyPoint(spec, id) {
    const raw = spec.points[id];
    return [num(raw[0]), num(raw[1])];
  }

  function centroidOf(points) {
    const ids = Object.keys(points);
    const acc = ids.reduce((sum, id) => [sum[0] + points[id][0], sum[1] + points[id][1]], [0, 0]);
    return [acc[0] / ids.length, acc[1] / ids.length];
  }

  function drawTriangle(ctx, w, h, spec, view) {
    const allow = allowSet(view);
    const points = {};
    Object.keys(spec.points).forEach((id) => { points[id] = polyPoint(spec, id); });
    const extra = [];
    (spec.aux || []).forEach((item) => {
      extra.push(Array.isArray(item.to) ? [num(item.to[0]), num(item.to[1])] : points[item.to] || points[item.a]);
      if (item.from) extra.push(points[item.from]);
    });
    (spec.right || []).forEach((item) => extra.push([num(item.at[0]), num(item.at[1])]));
    const all = Object.keys(points).map((id) => points[id]).concat(extra.filter(Boolean));
    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;
    all.forEach(([x, y]) => {
      minX = Math.min(minX, x);
      maxX = Math.max(maxX, x);
      minY = Math.min(minY, y);
      maxY = Math.max(maxY, y);
    });
    const span = Math.max(maxX - minX, maxY - minY, 1);
    const gutter = span * 0.38 + 0.35;
    const bounds = { minX: Math.min(minX, 0) - gutter, maxX: maxX + gutter, minY: Math.min(minY, 0) - gutter * 0.72, maxY: maxY + gutter };
    const S = mapper(bounds, w, h, 26);
    drawAxes(ctx, S, bounds, "O");
    const center = centroidOf(points);

    (spec.aux || []).filter((item) => on(allow, item.id)).forEach((item) => {
      const a = points[item.from];
      const b = Array.isArray(item.to) ? [num(item.to[0]), num(item.to[1])] : points[item.to];
      const p = S(a[0], a[1]);
      const q = S(b[0], b[1]);
      ctx.save();
      ctx.strokeStyle = GOLD;
      ctx.lineWidth = 1.5;
      ctx.setLineDash([6, 5]);
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(q.x, q.y);
      ctx.stroke();
      ctx.restore();
      if (item.label) {
        const mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
        const off = screenDir(S, mid[0], mid[1], -(b[1] - a[1]), b[0] - a[0]);
        const width = richWidth(ctx, item.label);
        const spot = S(mid[0], mid[1]);
        drawRich(ctx, item.label, spot.x + off.x * 14 - width / 2, spot.y + off.y * 14, GOLD);
      }
    });

    (spec.sides || []).forEach((item) => {
      const a = points[item.a];
      const b = points[item.b];
      const p = S(a[0], a[1]);
      const q = S(b[0], b[1]);
      ctx.save();
      ctx.strokeStyle = NAVY;
      ctx.lineWidth = 2.4;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(q.x, q.y);
      ctx.stroke();
      ctx.restore();
      if (item.label && on(allow, item.id)) {
        const mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
        const away = unit([mid[0] - center[0], mid[1] - center[1]]);
        const dir = screenDir(S, mid[0], mid[1], away[0], away[1]);
        const width = richWidth(ctx, item.label);
        const spot = S(mid[0], mid[1]);
        const flat = Math.abs(b[1] - a[1]) < Math.abs(b[0] - a[0]) * 0.35;
        const push = flat ? 22 : 16;
        drawRich(ctx, item.label, spot.x + dir.x * push - width / 2, spot.y + dir.y * push, INK);
      }
    });

    (spec.angles || []).filter((item) => on(allow, item.id)).forEach((item) => {
      const at = points[item.at];
      const others = Object.keys(points).filter((id) => id !== item.at).map((id) => points[id]);
      const color = item.role === "result" ? RED : GOLD;
      const a1 = Math.atan2(others[0][1] - at[1], others[0][0] - at[0]);
      const a2 = Math.atan2(others[1][1] - at[1], others[1][0] - at[0]);
      const target = Math.atan2(center[1] - at[1], center[0] - at[0]);
      const sweep = sweepContaining(a1, a2, target);
      const len = Math.min(Math.hypot(others[0][0] - at[0], others[0][1] - at[1]), Math.hypot(others[1][0] - at[0], others[1][1] - at[1]));
      const radius = Math.min(0.34 * len, span * 0.18);
      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      for (let i = 0; i <= 28; i += 1) {
        const t = sweep.start + sweep.delta * (i / 28);
        const q = S(at[0] + radius * Math.cos(t), at[1] + radius * Math.sin(t));
        if (i === 0) ctx.moveTo(q.x, q.y);
        else ctx.lineTo(q.x, q.y);
      }
      ctx.stroke();
      ctx.restore();
      if (item.label) {
        const mid = sweep.start + sweep.delta / 2;
        const long = item.label.length > 6;
        const outward = long ? -1.7 : 1.45;
        const spot = S(at[0] + radius * outward * Math.cos(mid), at[1] + radius * outward * Math.sin(mid));
        const width = richWidth(ctx, item.label);
        const rawX = long ? spot.x - width - 4 : spot.x - width / 2;
        const x = Math.max(8, Math.min(rawX, w - width - 8));
        const y = long ? spot.y + 18 : spot.y;
        drawRich(ctx, item.label, x, y, color);
      }
    });

    (spec.right || []).filter((item) => on(allow, item.id)).forEach((item) => {
      const at = [num(item.at[0]), num(item.at[1])];
      const u = unit([num(item.u[0]), num(item.u[1])]);
      const v = unit([num(item.v[0]), num(item.v[1])]);
      const s = span * 0.07;
      const corners = [
        [at[0] + s * u[0], at[1] + s * u[1]],
        [at[0] + s * (u[0] + v[0]), at[1] + s * (u[1] + v[1])],
        [at[0] + s * v[0], at[1] + s * v[1]],
      ];
      ctx.save();
      ctx.strokeStyle = GOLD;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      corners.forEach((point, index) => {
        const q = S(point[0], point[1]);
        if (index === 0) ctx.moveTo(q.x, q.y);
        else ctx.lineTo(q.x, q.y);
      });
      ctx.stroke();
      ctx.restore();
    });

    Object.keys(points).forEach((id) => {
      const point = points[id];
      dot(ctx, S, point[0], point[1], NAVY, 4.2);
      const away = unit([point[0] - center[0], point[1] - center[1]]);
      const nearOrigin = Math.hypot(point[0], point[1]) < 0.15;
      const dir = nearOrigin ? { x: -0.7, y: -1 } : screenDir(S, point[0], point[1], away[0], away[1]);
      const spot = S(point[0], point[1]);
      ctx.font = FONT_LG;
      ink(ctx, id, spot.x + dir.x * 18 - 6, spot.y + dir.y * 18, INK, FONT_LG);
    });

    drawNotes(ctx, w, h, (spec.notes || []).filter((item) => on(allow, item.id)));
  }

  function sweepContaining(a1, a2, target) {
    function ccw(from, to) {
      let d = to - from;
      while (d < 0) d += Math.PI * 2;
      while (d >= Math.PI * 2) d -= Math.PI * 2;
      return d;
    }
    const d12 = ccw(a1, a2);
    const d1t = ccw(a1, target);
    if (d1t <= d12 + 1e-4) return { start: a1, delta: d12 };
    return { start: a1, delta: d12 - Math.PI * 2 };
  }

  function drawProb(ctx, w, h, spec, view) {
    const stage = spec.stages[(view && view.stage) || spec.stage];
    if (!stage) throw new Error("这张分布列还没有数据");
    const heads = stage.cols;
    const cells = stage.cells;
    const highlight = new Set(stage.highlight || []);
    const left = 20;
    const tableW = w - 40;
    const colW = tableW / (heads.length + 1);
    const top = 48;
    const rowH = 36;

    ctx.save();
    drawRich(ctx, stage.title, left, 30, INK);
    heads.forEach((head, index) => {
      const x = left + (index + 1) * colW;
      if (highlight.has(index)) {
        ctx.fillStyle = "rgba(156,43,43,0.10)";
        ctx.fillRect(x, top, colW, rowH * 2);
      }
    });
    ctx.strokeStyle = "#d9cbb6";
    ctx.lineWidth = 1;
    ctx.strokeRect(left, top, tableW, rowH * 2);
    ctx.beginPath();
    ctx.moveTo(left, top + rowH);
    ctx.lineTo(left + tableW, top + rowH);
    for (let i = 1; i <= heads.length; i += 1) {
      ctx.moveTo(left + i * colW, top);
      ctx.lineTo(left + i * colW, top + rowH * 2);
    }
    ctx.stroke();
    function cell(text, col, row, color) {
      const width = richWidth(ctx, text, FONT_SM);
      const x = left + col * colW + Math.max(2, (colW - width) / 2);
      drawRich(ctx, text, x, top + row * rowH + 24, color || INK, FONT_SM);
    }
    cell(stage.colHead || "W", 0, 0);
    cell(stage.rowHead || "P", 0, 1);
    heads.forEach((head, index) => cell(plain(head), index + 1, 0, highlight.has(index) ? RED : INK));
    cells.forEach((cellText, index) => cell(plain(cellText), index + 1, 1, highlight.has(index) ? RED : INK));

    if (stage.nums && stage.nums.length) {
      const nums = stage.nums.map(num);
      const max = Math.max(...nums, 1e-6);
      const plotTop = top + rowH * 2 + 36;
      const plotBottom = h - (stage.note ? 74 : 28);
      const base = plotBottom;
      heads.forEach((head, index) => {
        const x = left + (index + 1) * colW + colW / 2;
        const barH = ((plotBottom - plotTop) * nums[index]) / max;
        const hot = highlight.has(index);
        ctx.globalAlpha = hot || !highlight.size ? 1 : 0.4;
        ctx.fillStyle = hot ? RED : NAVY;
        ctx.fillRect(x - Math.min(26, colW * 0.34), base - barH, Math.min(52, colW * 0.68), Math.max(barH, 1));
        ctx.globalAlpha = 1;
        const label = plain(cells[index]);
        ctx.font = FONT_SM;
        const lw = ctx.measureText(label).width;
        ink(ctx, label, x - lw / 2, base - barH - 8, hot ? RED : INK, FONT_SM);
        ctx.font = FONT_SM;
        ctx.fillStyle = MUTED;
        const ht = plain(head);
        ctx.fillText(ht, x - ctx.measureText(ht).width / 2, base + 16);
      });
      ctx.strokeStyle = AXIS;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(left + colW, base);
      ctx.lineTo(left + tableW, base);
      ctx.stroke();
    }
    if (stage.note) {
      const parts = String(stage.note).split("，");
      const lines = [];
      let line = "";
      parts.forEach((part, index) => {
        const next = line ? line + "，" + part : part;
        if (line && richWidth(ctx, next, FONT_SM) > w - 36) {
          lines.push(line);
          line = part;
        } else line = next;
        if (index === parts.length - 1 && line) lines.push(line);
      });
      lines.forEach((row, index) => {
        drawRich(ctx, row, left, h - 8 - (lines.length - 1 - index) * 18, INK, FONT_SM);
      });
    }
    ctx.restore();
  }

  function plotFn(id, x) {
    if (id === "odd") {
      if (Math.abs(x) < 1e-8) return 0;
      const t = Math.abs(x);
      const v = (t * t - 3) * Math.exp(t) + 2;
      return x > 0 ? v : -v;
    }
    if (id === "oddRight") return x > 0 ? (x * x - 3) * Math.exp(x) + 2 : NaN;
    if (id === "oddLeft") {
      if (x >= 0) return NaN;
      const t = -x;
      return -((t * t - 3) * Math.exp(t) + 2);
    }
    return NaN;
  }

  function drawPlot(ctx, w, h, spec) {
    const xmin = spec.xmin;
    const xmax = spec.xmax;
    const n = 180;
    const curves = (spec.curves || []).map((curve) => {
      const pts = [];
      for (let i = 0; i <= n; i += 1) {
        const x = xmin + ((xmax - xmin) * i) / n;
        pts.push({ x: x, y: plotFn(curve.id, x) });
      }
      return { curve: curve, pts: pts };
    });
    let minY = -4;
    let maxY = 4;
    curves.forEach((entry) => {
      entry.pts.forEach((p) => {
        if (!Number.isFinite(p.y) || Math.abs(p.y) > 24) return;
        minY = Math.min(minY, p.y);
        maxY = Math.max(maxY, p.y);
      });
    });
    function markY(mark) {
      if (mark.y === "odd") return plotFn("odd", num(mark.x));
      return num(mark.y);
    }
    (spec.marks || []).forEach((mark) => {
      const y = markY(mark);
      if (Number.isFinite(y)) {
        minY = Math.min(minY, y);
        maxY = Math.max(maxY, y);
      }
    });
    const span = Math.max(maxY - minY, 1);
    minY -= span * 0.12;
    maxY += span * 0.18;
    const plot = { l: 36, r: w - 16, t: 28, b: h - 28 };
    function X(x) { return plot.l + ((x - xmin) / (xmax - xmin)) * (plot.r - plot.l); }
    function Y(y) { return plot.t + ((maxY - y) / (maxY - minY)) * (plot.b - plot.t); }
    ctx.strokeStyle = AXIS;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(plot.l, Y(0));
    ctx.lineTo(plot.r, Y(0));
    if (xmin < 0 && xmax > 0) {
      ctx.moveTo(X(0), plot.t);
      ctx.lineTo(X(0), plot.b);
    }
    ctx.stroke();
    ctx.font = FONT_SM;
    ctx.fillStyle = MUTED;
    ctx.fillText("x", plot.r - 10, Y(0) - 6);
    (spec.guides || []).forEach((guide) => {
      ctx.save();
      ctx.strokeStyle = GOLD;
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      if (guide.axis === "y") {
        const y = num(guide.at);
        ctx.moveTo(plot.l, Y(y));
        ctx.lineTo(plot.r, Y(y));
        ctx.stroke();
        if (guide.label) ink(ctx, guide.label, plot.l + 6, Y(y) - 6, GOLD, FONT_SM);
      } else {
        const x = num(guide.at);
        ctx.moveTo(X(x), plot.t);
        ctx.lineTo(X(x), plot.b);
        ctx.stroke();
        if (guide.label) ink(ctx, guide.label, X(x) + 4, plot.t + 14, GOLD, FONT_SM);
      }
      ctx.restore();
    });
    curves.forEach((entry) => {
      ctx.save();
      ctx.strokeStyle = entry.curve.color || NAVY;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      let pen = false;
      entry.pts.forEach((p) => {
        if (!Number.isFinite(p.y) || p.y < minY || p.y > maxY) { pen = false; return; }
        const sx = X(p.x);
        const sy = Y(p.y);
        if (!pen) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
        pen = true;
      });
      ctx.stroke();
      ctx.restore();
    });
    (spec.marks || []).forEach((mark) => {
      const x = num(mark.x);
      const y = markY(mark);
      const color = mark.role === "result" ? RED : NAVY;
      ctx.beginPath();
      ctx.fillStyle = color;
      ctx.arc(X(x), Y(y), 4.2, 0, Math.PI * 2);
      ctx.fill();
      if (mark.label) ink(ctx, mark.label, X(x) + 8, Y(y) - 8, color, FONT_SM);
    });
    if (spec.note) ink(ctx, spec.note, 12, 18, spec.noteRole === "result" ? RED : NAVY, FONT_SM);
  }

  function draw(canvas, spec, view) {
    const { ctx, w, h } = resize(canvas);
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = PAPER;
    ctx.fillRect(0, 0, w, h);
    const kind = spec && spec.kind;
    if (kind === "vector") drawVector(ctx, w, h, spec, view);
    else if (kind === "bars") drawBars(ctx, w, h, spec, view);
    else if (kind === "triangle") drawTriangle(ctx, w, h, spec, view);
    else if (kind === "prob") drawProb(ctx, w, h, spec, view);
    else if (kind === "plot") drawPlot(ctx, w, h, spec, view);
    else {
      ctx.fillStyle = MUTED;
      ctx.font = FONT;
      ctx.fillText("这道题还没有配图。", 24, 36);
    }
  }

  root.ChuanBoard = { draw };
})(typeof globalThis !== "undefined" ? globalThis : this);
