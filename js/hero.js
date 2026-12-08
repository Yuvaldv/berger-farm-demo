/* One Saturday at the farm. The clock runs from 10:00 (opening) to 14:30 (closing) and the sun crosses the sky as you
   scroll. The farm's own photos drop in from below one by one as polaroids, swell as they pass the camera, and land
   rotated in a growing pile: the family album of the day. Positions are computed per frame from the album box. */
(() => {
  const hero = document.querySelector("[data-hero]");
  const album = hero && hero.querySelector("[data-album]");
  if (!album) return;
  const pols = [...album.querySelectorAll(".pol")];
  const N = pols.length;
  const clockEl = hero.querySelector("[data-clock]");
  const bar = hero.querySelector("[data-clockbar]");
  const clamp = (x) => Math.min(1, Math.max(0, x));
  const ramp = (p, a, b) => clamp((p - a) / (b - a));
  const easeOut = (t) => 1 - Math.pow(1 - t, 3);
  const spec = pols.map((el) => ({ x: +el.style.getPropertyValue("--x") / 100, y: +el.style.getPropertyValue("--y") / 100, r: parseFloat(el.style.getPropertyValue("--r")) }));
  let box, vh;

  function measure() {
    const a = album.getBoundingClientRect(), s = hero.querySelector(".hero__stage").getBoundingClientRect();
    box = { w: a.width, h: a.height, top: a.top - s.top };
    vh = s.height;
  }

  function update(p) {
    if (!box) measure();
    const t = ramp(p, 0.03, 0.85);
    const mins = 600 + Math.round((270 * t) / 5) * 5;
    const txt = `${Math.floor(mins / 60)}:${String(mins % 60).padStart(2, "0")}`;
    if (clockEl.textContent !== txt) clockEl.textContent = txt;
    bar.style.transform = `scaleX(${t.toFixed(4)})`;
    hero.style.setProperty("--sun", t.toFixed(4));
    hero.style.setProperty("--p", p.toFixed(4));

    pols.forEach((el, i) => {
      const s = spec[i];
      const a0 = i === 0 ? -1 : 0.04 + (i - 1) * 0.105;
      const k = i === 0 ? 1 : easeOut(ramp(p, a0, a0 + 0.15));
      const fx = s.x * box.w, fy = s.y * box.h;
      const sx = box.w * 0.5, sy = vh - box.top + box.h * 0.25; // start below the stage
      const X = sx + (fx - sx) * k, Y = sy + (fy - sy) * k;
      const R = s.r * (1 + (1 - k) * 3);
      const lift = Math.sin(Math.PI * k);
      const S = 1 + 0.3 * lift;
      el.style.transform = `translate3d(${X.toFixed(1)}px,${Y.toFixed(1)}px,0) rotate(${R.toFixed(2)}deg) scale(${S.toFixed(3)})`;
      el.style.zIndex = String(10 + i);
      el.style.opacity = k > 0.001 ? "1" : "0";
      el.classList.toggle("is-lifted", lift > 0.35);
    });
  }

  let last = 0;
  addEventListener("resize", () => { box = null; update(last); });
  window.HERO = { update(p) { last = p; update(p); } };
  update(matchMedia("(prefers-reduced-motion: reduce)").matches ? 1 : 0);
})();
