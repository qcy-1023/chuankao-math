/* 按方程画圆锥曲线和圆，坐标单位长度相同，避免椭圆被拉变形。 */
(function (root) {
  const M = () => root.ChuanMath;

  function resize(canvas) {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(10, rect.width);
    const h = Math.max(10, rect.height);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx, w, h };
  }

  function niceStep(range) {
    const raw = (range * 2) / 8;
    if (!(raw > 0)) return 1;
    const pow = 10 ** Math.floor(Math.log10(raw));
    const n = raw / pow;
    const f = n < 1.5 ? 1 : n < 3.5 ? 2 : n < 7.5 ? 5 : 10;
    return f * pow;
  }

  function curveSpan(c) {
    if (!c) return 2;
    if (c.type === "ellipse" || c.type === "hyperbola") {
      const extra = c.c ? c.a2 / c.c : 0;
      return Math.max(c.a || 0, c.b || 0, c.c || 0, extra, 2);
    }
    if (c.type === "parabola") return Math.max((c.p || 1) * 2.4, 3);
    return Math.max(Math.abs(c.cx || 0) + (c.r || 0), Math.abs(c.cy || 0) + (c.r || 0), 2);
  }

  function rangeOf(state) {
    const c = state.curve;
    let m = Math.max(curveSpan(c), curveSpan(state.ghost));
    const hit = state.hit;
    if (hit) {
      hit.points.forEach((p) => {
        if (Math.abs(p.x) < 24 && Math.abs(p.y) < 24) {
          m = Math.max(m, Math.abs(p.x) * 1.12, Math.abs(p.y) * 1.12);
        }
      });
    }
    (state.marks || []).forEach((p) => {
      if (Math.abs(p.x) < 24 && Math.abs(p.y) < 24) {
        m = Math.max(m, Math.abs(p.x) * 1.2, Math.abs(p.y) * 1.2);
      }
    });
    return Math.min(m * 1.18, 22);
  }

  function clipSegment(range, frame) {
    const R = range;
    const found = [];
    function push(x, y) {
      if (Math.abs(x) <= R + 1e-6 && Math.abs(y) <= R + 1e-6) {
        if (!found.some((q) => Math.hypot(q.x - x, q.y - y) < 1e-6)) found.push({ x, y });
      }
    }
    if (frame.mode === "vertical") {
      if (Math.abs(frame.x) <= R) return [{ x: frame.x, y: -R }, { x: frame.x, y: R }];
      return null;
    }
    const k = frame.k;
    const m = frame.m;
    push(-R, -k * R + m);
    push(R, k * R + m);
    if (Math.abs(k) > 1e-10) {
      push((R - m) / k, R);
      push((-R - m) / k, -R);
    }
    if (found.length < 2) return null;
    let best = [found[0], found[1]];
    let dist = 0;
    for (let i = 0; i < found.length; i += 1) {
      for (let j = i + 1; j < found.length; j += 1) {
        const d = Math.hypot(found[i].x - found[j].x, found[i].y - found[j].y);
        if (d > dist) { dist = d; best = [found[i], found[j]]; }
      }
    }
    return best;
  }

  function mount(canvas) {
    let state = null;
    let t = 0;
    let raf = 0;
    const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    function stop() {
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
    }

    function loop(now) {
      t = ((now || 0) / 9000) % 1;
      draw();
      if (state && state.animate && !reduced) raf = requestAnimationFrame(loop);
    }

    function set(next) {
      state = next;
      stop();
      if (state && state.animate && !reduced) raf = requestAnimationFrame(loop);
      else draw();
    }

    function draw() {
      const { ctx, w, h } = resize(canvas);
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = "#fbf7f0";
      ctx.fillRect(0, 0, w, h);
      if (!state || !state.curve) {
        ctx.fillStyle = "#8a8175";
        ctx.font = "15px Microsoft YaHei, sans-serif";
        ctx.fillText("填好方程后，这里画出标准图形。", 24, 36);
        return;
      }
      const range = rangeOf(state);
      const pad = 46;
      const scale = Math.min(w - pad * 2, h - pad * 2) / (2 * range);
      const ox = w / 2;
      const oy = h / 2;
      const S = (x, y) => ({ x: ox + x * scale, y: oy - y * scale });

      const step = niceStep(range);
      ctx.lineWidth = 1;
      ctx.strokeStyle = "#eadfce";
      ctx.fillStyle = "#8d8376";
      ctx.font = "12px Palatino Linotype, Songti SC, SimSun, serif";
      ctx.beginPath();
      for (let v = 0; v <= range + 1e-6; v += step) {
        [[v, -range, v, range], [-v, -range, -v, range], [-range, v, range, v], [-range, -v, range, -v]].forEach((seg) => {
          if (Math.abs(seg[0]) > range && Math.abs(seg[2]) > range) return;
          const a = S(seg[0], seg[1]);
          const b = S(seg[2], seg[3]);
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
        });
        if (v > 0) {
          const tx = S(v, 0);
          const ty = S(0, v);
          ctx.fillText(M().plainNum(v), tx.x - 8, tx.y + 14);
          ctx.fillText(M().plainNum(v), ty.x + 6, ty.y + 4);
        }
      }
      ctx.stroke();

      ctx.strokeStyle = "#3e3a34";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      const x0 = S(-range, 0);
      const x1 = S(range, 0);
      const y0 = S(0, -range);
      const y1 = S(0, range);
      ctx.moveTo(x0.x, x0.y); ctx.lineTo(x1.x, x1.y);
      ctx.moveTo(y0.x, y0.y); ctx.lineTo(y1.x, y1.y);
      ctx.stroke();
      ctx.fillStyle = "#1c1915";
      ctx.font = "16px Palatino Linotype, Songti SC, SimSun, serif";
      ctx.fillText("x", x1.x - 14, x1.y - 8);
      ctx.fillText("y", y1.x + 8, y1.y + 16);
      const origin = S(0, 0);
      ctx.fillText("O", origin.x - 14, origin.y + 16);

      const curve = state.curve;
      const show = state.show || {};
      const prop = state.prop;
      const listed = state.highlight;
      function hot(name) {
        return !!(listed && listed.length && listed.indexOf(name) >= 0);
      }
      function layer(name, fn) {
        ctx.save();
        ctx.globalAlpha = !listed || !listed.length || hot(name) ? 1 : 0.28;
        fn(hot(name));
        ctx.restore();
      }

      function strokeLine(a, b, color, width, dash) {
        const p = S(a.x, a.y);
        const q = S(b.x, b.y);
        ctx.save();
        ctx.strokeStyle = color;
        ctx.lineWidth = width;
        ctx.setLineDash(dash || []);
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(q.x, q.y);
        ctx.stroke();
        ctx.restore();
      }

      layer("asymptote", () => {
        if (show.asymptote === false || !prop || !prop.asymptoteSlope) return;
        const s = prop.asymptoteSlope;
        [s, -s].forEach((k) => {
          const seg = clipSegment(range, { mode: "slope", k, m: 0 });
          if (seg) strokeLine(seg[0], seg[1], "#8a6a32", 1.2, [7, 5]);
        });
      });
      layer("directrix", () => {
        if (show.directrix === false) return;
        if (prop && prop.directrixAbs) {
          const d = prop.directrixAbs;
          if (curve.axis === "x") {
            [-d, d].forEach((x) => strokeLine({ x, y: -range }, { x, y: range }, "#8a6a32", 1.1, [2, 6]));
          } else {
            [-d, d].forEach((y) => strokeLine({ x: -range, y }, { x: range, y }, "#8a6a32", 1.1, [2, 6]));
          }
        }
        if (curve.type === "parabola" && prop) {
          const d = prop.directrixValue;
          if (curve.axis === "x") strokeLine({ x: d, y: -range }, { x: d, y: range }, "#8a6a32", 1.1, [2, 6]);
          else strokeLine({ x: -range, y: d }, { x: range, y: d }, "#8a6a32", 1.1, [2, 6]);
        }
      });
      layer("triangle", () => {
        if (!state.hit || state.hit.kind !== "secant" || show.triangle === false) return;
        const A = state.hit.points[0];
        const B = state.hit.points[1];
        const o = S(0, 0);
        const a = S(A.x, A.y);
        const b = S(B.x, B.y);
        ctx.beginPath();
        ctx.moveTo(o.x, o.y); ctx.lineTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.closePath();
        ctx.fillStyle = "rgba(156,43,43,0.10)";
        ctx.fill();
      });

      if (state.ghost) {
        ctx.save();
        ctx.globalAlpha = 0.72;
        drawCurve(ctx, S, state.ghost, range, false, { color: "#c4b49a", width: 1.7, dash: [7, 5] });
        ctx.restore();
      }
      layer("curve", (isHot) => drawCurve(ctx, S, curve, range, isHot));

      let currentSeg = null;
      function drawFrame(frame, color, width, dash) {
        const seg = clipSegment(range, frame);
        if (!seg) return null;
        strokeLine(seg[0], seg[1], color, width, dash);
        return seg;
      }
      layer("alt", (isHot) => {
        if (state.altFrame) drawFrame(state.altFrame, "#d7a3a3", isHot ? 2.2 : 1.3, [5, 4]);
      });
      (state.trails || []).forEach((frame) => {
        const seg = clipSegment(range, frame);
        if (seg) strokeLine(seg[0], seg[1], "rgba(156,43,43,0.28)", 1.15, []);
      });
      (state.polys || []).forEach((poly) => {
        if (!poly.points || poly.points.length < 2) return;
        ctx.save();
        ctx.strokeStyle = poly.color || "rgba(30,58,95,0.35)";
        ctx.lineWidth = poly.width || 1.5;
        ctx.setLineDash(poly.dash || []);
        ctx.beginPath();
        poly.points.forEach((p, i) => {
          const q = S(p.x, p.y);
          if (i === 0) ctx.moveTo(q.x, q.y);
          else ctx.lineTo(q.x, q.y);
        });
        ctx.stroke();
        ctx.restore();
      });
      layer("line", (isHot) => {
        if (show.line === false || !state.hit || !state.hit.frame) return;
        currentSeg = drawFrame(state.hit.frame, "#9c2b2b", isHot ? 2.8 : 1.7, []);
      });
      layer("chord", (isHot) => {
        if (show.chord === false || !state.hit || state.hit.points.length !== 2) return;
        const A = state.hit.points[0];
        const B = state.hit.points[1];
        strokeLine(A, B, "#9c2b2b", isHot ? 4.2 : 3, []);
      });

      function dot(x, y, color, r) {
        const p = S(x, y);
        ctx.beginPath();
        ctx.fillStyle = color;
        ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
        ctx.fill();
      }
      function tag(text, x, y, dx, dy) {
        const p = S(x, y);
        ctx.font = "15px Palatino Linotype, Songti SC, SimSun, serif";
        ctx.lineWidth = 3;
        ctx.strokeStyle = "rgba(251,247,240,0.9)";
        ctx.strokeText(text, p.x + dx, p.y + dy);
        ctx.fillStyle = "#1c1915";
        ctx.fillText(text, p.x + dx, p.y + dy);
      }

      layer("vertices", (isHot) => {
        if (show.vertices === false || !prop || !prop.vertices) return;
        prop.vertices.forEach((p) => dot(p[0], p[1], "#1e3a5f", isHot ? 5 : 3.5));
        (prop.covertices || []).forEach((p) => dot(p[0], p[1], "#1e3a5f", isHot ? 4.5 : 3));
      });
      layer("foci", (isHot) => {
        if (show.foci === false) return;
        if (prop && prop.foci) {
          prop.foci.forEach((p, i) => {
            dot(p[0], p[1], "#9c2b2b", isHot ? 6 : 4.5);
            tag(i === 0 ? "F₁" : "F₂", p[0], p[1], 8, -8);
          });
        }
        if (curve.type === "parabola" && prop && prop.focus) {
          dot(prop.focus[0], prop.focus[1], "#9c2b2b", isHot ? 6 : 4.5);
          tag("F", prop.focus[0], prop.focus[1], 8, -8);
        }
      });
      if (curve.type === "circle") {
        dot(curve.cx, curve.cy, "#9c2b2b", 4);
        tag("C", curve.cx, curve.cy, 8, -8);
      }
      layer("points", (isHot) => {
        if (show.points === false || !state.hit) return;
        state.hit.points.forEach((p) => {
          dot(p.x, p.y, "#1c1915", isHot ? 5.5 : 4);
          if (p.name) tag(p.name, p.x, p.y, 8, 16);
        });
      });
      layer("marks", (isHot) => {
        (state.marks || []).forEach((p) => {
          dot(p.x, p.y, p.color || "#9c2b2b", isHot ? 5.5 : 4.5);
          if (p.name) tag(p.name, p.x, p.y, p.dx != null ? p.dx : 8, p.dy != null ? p.dy : -10);
        });
      });
      layer("asymptote", () => {
        if (!state.labelAsymptotes || show.asymptote === false || !prop || !prop.asymptoteSlope) return;
        const kAbs = prop.asymptoteSlope;
        [kAbs, -kAbs].forEach((k) => {
          const text = "y=" + (k < 0 ? "−" : "") + M().plainNum(Math.abs(k)) + " x";
          const span = range * 0.8;
          const norm = Math.hypot(1, k);
          const x = span / norm;
          const y = (k * span) / norm;
          const lift = (k >= 0 ? 1 : -1) * Math.min(0.46, range * 0.1);
          tag(text, x, y + lift, k >= 0 ? -78 : -48, k >= 0 ? -6 : 18);
        });
      });
      if (currentSeg && state.lineLabel) {
        tag(state.lineLabel, (currentSeg[0].x + currentSeg[1].x) / 2, (currentSeg[0].y + currentSeg[1].y) / 2, 10, -14);
      }
      if (state.motionNote) {
        ctx.save();
        ctx.font = "14px Palatino Linotype, Songti SC, SimSun, serif";
        const text = state.motionNote;
        const bw = Math.min(w - 28, ctx.measureText(text).width + 24);
        const bh = 32;
        ctx.fillStyle = "rgba(255,253,248,0.94)";
        ctx.strokeStyle = "#d9cbb6";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.rect(14, h - bh - 14, bw, bh);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#9c2b2b";
        ctx.fillText(text, 26, h - bh + 8);
        ctx.restore();
      }

      if (state.animate && !reduced) {
        const phase = curve.type === "hyperbola" ? t * 2 : t;
        const point = M().samplePoint(curve, phase);
        if (point && Math.abs(point.x) < range * 2 && Math.abs(point.y) < range * 2) {
          const check = M().definitionCheck(curve, point);
          const targets = [];
          if (prop && prop.foci) prop.foci.forEach((f) => targets.push(f));
          else if (prop && prop.focus) targets.push(prop.focus);
          else if (curve.type === "circle") targets.push([curve.cx, curve.cy]);
          targets.forEach((f) => strokeLine(point, { x: f[0], y: f[1] }, "#1f6b4a", 1.4, [4, 3]));
          if (curve.type === "parabola") {
            const d = prop.directrixValue;
            const foot = curve.axis === "x" ? { x: d, y: point.y } : { x: point.x, y: d };
            strokeLine(point, foot, "#1f6b4a", 1.4, [4, 3]);
          }
          dot(point.x, point.y, "#1f6b4a", 5);
          tag("P", point.x, point.y, 8, -10);
          const lines = [
            check.label,
            M().plainNum(check.shown) + "    应等于 " + M().plainNum(check.expect),
          ];
          ctx.font = "13px Microsoft YaHei, PingFang SC, sans-serif";
          const bw = 230;
          const bh = 48;
          ctx.fillStyle = "rgba(255,253,248,0.94)";
          ctx.strokeStyle = "#d9cbb6";
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.rect(14, h - bh - 14, bw, bh);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = "#1c1915";
          lines.forEach((line, i) => ctx.fillText(line, 26, h - bh + 8 + i * 18));
        }
      }
    }

    function drawCurve(ctx, S, curve, range, hot, style) {
      ctx.save();
      ctx.strokeStyle = style && style.color ? style.color : "#1e3a5f";
      ctx.lineWidth = style && style.width ? style.width : (hot ? 3.2 : 2.25);
      if (style && style.dash) ctx.setLineDash(style.dash);
      ctx.lineJoin = "round";
      ctx.beginPath();
      let started = false;
      function pen(x, y) {
        if (!Number.isFinite(x) || !Number.isFinite(y)) { started = false; return; }
        if (Math.abs(x) > range * 2.2 || Math.abs(y) > range * 2.2) { started = false; return; }
        const p = S(x, y);
        if (!started) { ctx.moveTo(p.x, p.y); started = true; }
        else ctx.lineTo(p.x, p.y);
      }
      if (curve.type === "ellipse") {
        for (let i = 0; i <= 240; i += 1) {
          const a = (i / 240) * Math.PI * 2;
          if (curve.axis === "x") pen(curve.a * Math.cos(a), curve.b * Math.sin(a));
          else pen(curve.b * Math.cos(a), curve.a * Math.sin(a));
        }
        ctx.closePath();
      } else if (curve.type === "hyperbola") {
        [-1, 1].forEach((branch) => {
          started = false;
          for (let i = 0; i <= 80; i += 1) {
            const u = -1.2 + (2.4 * i) / 80;
            const sec = 1 / Math.cos(u);
            const tan = Math.tan(u);
            if (curve.axis === "x") pen(branch * curve.a * sec, curve.b * tan);
            else pen(curve.b * tan, branch * curve.a * sec);
          }
          ctx.stroke();
          ctx.beginPath();
          started = false;
        });
      } else if (curve.type === "parabola") {
        const n = 160;
        for (let i = 0; i <= n; i += 1) {
          const s = -range * 1.15 + ((range * 2.3) * i) / n;
          if (curve.axis === "x") pen((s * s) / (2 * curve.signed), s);
          else pen(s, (s * s) / (2 * curve.signed));
        }
      } else {
        for (let i = 0; i <= 180; i += 1) {
          const a = (i / 180) * Math.PI * 2;
          pen(curve.cx + curve.r * Math.cos(a), curve.cy + curve.r * Math.sin(a));
        }
        ctx.closePath();
      }
      if (curve.type !== "hyperbola") ctx.stroke();
      ctx.restore();
    }

    const observer = new ResizeObserver(() => draw());
    observer.observe(canvas);

    return {
      set,
      draw,
      destroy() {
        stop();
        observer.disconnect();
      },
      snapshot() {
        draw();
        return canvas.toDataURL("image/png");
      },
    };
  }

  root.ChuanFigure = { mount };
})(typeof globalThis !== "undefined" ? globalThis : this);
