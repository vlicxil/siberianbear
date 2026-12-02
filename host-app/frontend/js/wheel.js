window.SM_WHEEL = (function () {
  let canvas, ctx, pointer, sectors = [];
  let angle = 0;
  let spinning = false;
  let lastTick = -1;

  function draw(rot) {
    const size = canvas.width;
    const r = size / 2 - 4;
    const arc = (Math.PI * 2) / sectors.length;

    ctx.clearRect(0, 0, size, size);
    ctx.save();
    ctx.translate(size / 2, size / 2);
    ctx.rotate(rot);

    sectors.forEach((s, i) => {
      const a0 = i * arc - Math.PI / 2;
      const a1 = a0 + arc;

      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, r, a0, a1);
      ctx.closePath();
      ctx.fillStyle = s.bg;
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#FFFFFF';
      ctx.stroke();

      ctx.save();
      ctx.rotate(a0 + arc / 2);
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = s.text;
      ctx.font = '700 22px Inter, sans-serif';
      ctx.fillText(s.l1, r - 26, -11);
      ctx.font = '600 18px Inter, sans-serif';
      ctx.globalAlpha = s.text === '#FFFFFF' ? 0.9 : 0.75;
      ctx.fillText(s.l2, r - 26, 13);
      ctx.restore();
    });

    ctx.beginPath();
    ctx.arc(0, 0, r - 1.5, 0, Math.PI * 2);
    ctx.lineWidth = 3;
    ctx.strokeStyle = 'rgba(20, 23, 26, 0.08)';
    ctx.stroke();

    for (let i = 0; i < sectors.length; i++) {
      const a = i * arc - Math.PI / 2;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * (r - 10), Math.sin(a) * (r - 10), 4.5, 0, Math.PI * 2);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = 'rgba(20, 23, 26, 0.2)';
      ctx.stroke();
    }

    ctx.restore();
  }

  function tick() {
    pointer.classList.add('is-tick');
    clearTimeout(pointer._t);
    pointer._t = setTimeout(() => pointer.classList.remove('is-tick'), 70);
  }

  return {
    init(canvasEl, pointerEl, list) {
      canvas = canvasEl;
      ctx = canvas.getContext('2d');
      pointer = pointerEl;
      sectors = list;
      draw(0);
    },

    busy: () => spinning,

    spinTo(index) {
      return new Promise((resolve) => {
        if (spinning) return;
        spinning = true;

        const twoPi = Math.PI * 2;
        const arc = twoPi / sectors.length;
        const jitter = (Math.random() - 0.5) * arc * 0.5;
        const targetMod = ((-((index + 0.5) * arc) + jitter) % twoPi + twoPi) % twoPi;
        const curMod = ((angle % twoPi) + twoPi) % twoPi;
        let delta = targetMod - curMod;
        if (delta <= 0) delta += twoPi;

        const start = angle;
        const total = 5 * twoPi + delta;
        const t0 = performance.now();

        function step(now) {
          const p = Math.min((now - t0) / 4200, 1);
          angle = start + total * (1 - Math.pow(1 - p, 4));
          draw(angle);

          const cur = Math.floor(((((-angle) % twoPi) + twoPi) % twoPi) / arc) % sectors.length;
          if (cur !== lastTick && p < 0.99) { lastTick = cur; tick(); }

          if (p < 1) requestAnimationFrame(step);
          else {
            angle = ((angle % twoPi) + twoPi) % twoPi;
            spinning = false;
            resolve();
          }
        }
        requestAnimationFrame(step);
      });
    }
  };
})();
