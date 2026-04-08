/* ===========================
   WYPE — script.js
   =========================== */

// ── NAV scroll ──────────────────────────────
const nav = document.getElementById('nav');
window.addEventListener('scroll', () => {
  nav.classList.toggle('scrolled', window.scrollY > 40);
});

// ── Mobile hamburger ────────────────────────
const hamburger = document.getElementById('hamburger');
const navLinks  = document.getElementById('navLinks');
hamburger.addEventListener('click', () => navLinks.classList.toggle('open'));
navLinks.querySelectorAll('a').forEach(l => l.addEventListener('click', () => navLinks.classList.remove('open')));

// ── Sticky CTA ──────────────────────────────
const stickyCta = document.getElementById('stickyCta');
const heroEl    = document.getElementById('hero');
new IntersectionObserver(([e]) => {
  stickyCta.classList.toggle('visible', !e.isIntersecting);
}, { threshold: 0.1 }).observe(heroEl);


/* =====================================================
   DIRTY → CLEAN  HERO  SCRUB  EFFECT
   =====================================================
   The hero shows the real towel photo underneath.
   A canvas on top is painted with a grimy/dirty layer.
   Moving the sponge cursor over the hero erases the
   dirty layer, revealing the clean white logo beneath.
   ===================================================== */

(function initScrubEffect() {
  const hero   = document.getElementById('hero');
  const canvas = document.getElementById('dirtyCanvas');
  const hint   = document.getElementById('heroHint');
  const cursor = document.getElementById('spongeCursor');

  if (!canvas || !hero) return;

  let ctx, W, H;
  let hasStarted  = false;
  let totalPixels = 0;
  let revealed    = 0;

  // ── Size canvas to hero ───────────────────
  function resize() {
    W = hero.offsetWidth;
    H = hero.offsetHeight;
    canvas.width  = W;
    canvas.height = H;
    if (ctx) drawDirt();
  }

  // ── Paint realistic wet car-wash surface ──
  function drawDirt() {
    ctx.clearRect(0, 0, W, H);
    const rng = seededRand(42);

    // ── Base wet film ───────────────────────
    // Very thin translucent layer — like a car
    // just doused. Not opaque, just a film.
    ctx.fillStyle = 'rgba(160, 180, 195, 0.62)';
    ctx.fillRect(0, 0, W, H);

    // Uneven soap distribution — some areas have
    // more residue than others (natural run-off)
    for (let i = 0; i < 10; i++) {
      const x = rng() * W;
      const y = rng() * H;
      const r = 150 + rng() * 300;
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, `rgba(200,210,220,${0.12 + rng()*0.1})`);
      g.addColorStop(1, 'rgba(200,210,220,0)');
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI*2);
      ctx.fillStyle = g; ctx.fill();
    }

    // ── Soap foam — irregular frothy patches ─
    // Real foam is NOT perfect circles — it's
    // irregular, overlapping, matte white blobs.
    for (let i = 0; i < 320; i++) {
      const fx = rng() * W;
      const fy = rng() * H;
      // Squash and skew randomly — no perfect circles
      const rx = 3 + rng() * 16;
      const ry = rx * (0.5 + rng() * 0.7);
      const angle = rng() * Math.PI;
      const alpha = 0.06 + rng() * 0.18;

      ctx.save();
      ctx.translate(fx, fy);
      ctx.rotate(angle);
      ctx.scale(1, ry / rx);
      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
      g.addColorStop(0,   `rgba(245,248,252,${alpha})`);
      g.addColorStop(0.6, `rgba(235,242,250,${alpha * 0.6})`);
      g.addColorStop(1,   'rgba(230,240,250,0)');
      ctx.beginPath(); ctx.arc(0, 0, rx, 0, Math.PI*2);
      ctx.fillStyle = g; ctx.fill();
      ctx.restore();
    }

    // Denser foam concentrations — where suds pool
    for (let c = 0; c < 6; c++) {
      const cx = rng() * W;
      const cy = rng() * H;
      for (let i = 0; i < 30; i++) {
        const ox = (rng() - 0.5) * 120;
        const oy = (rng() - 0.5) * 80;
        const r  = 4 + rng() * 18;
        const a  = 0.1 + rng() * 0.22;
        const g  = ctx.createRadialGradient(cx+ox, cy+oy, 0, cx+ox, cy+oy, r);
        g.addColorStop(0, `rgba(252,253,255,${a})`);
        g.addColorStop(1, 'rgba(240,245,255,0)');
        ctx.beginPath(); ctx.arc(cx+ox, cy+oy, r, 0, Math.PI*2);
        ctx.fillStyle = g; ctx.fill();
      }
    }

    // ── Water droplets — realistic physics ───
    // On a waxed panel, water beads. Each bead is
    // slightly flattened, darker toward the base
    // (refraction), with a single soft highlight.
    for (let i = 0; i < 160; i++) {
      const bx = rng() * W;
      const by = rng() * H;
      const br = 2.5 + rng() * 11;
      const scaleY = 0.55 + rng() * 0.25;  // flatten vertically

      ctx.save();
      ctx.translate(bx, by);
      ctx.scale(1, scaleY);

      // Body — cool blue-grey, barely opaque
      const body = ctx.createRadialGradient(0, -br*0.1, 0, 0, br*0.15, br);
      body.addColorStop(0,   'rgba(190,210,230,0.08)');
      body.addColorStop(0.5, 'rgba(160,190,220,0.12)');
      body.addColorStop(0.85,'rgba(130,165,205,0.22)');
      body.addColorStop(1,   'rgba(100,140,180,0.28)');
      ctx.beginPath(); ctx.arc(0, 0, br, 0, Math.PI*2);
      ctx.fillStyle = body; ctx.fill();

      // Edge rim — thin bright line
      ctx.beginPath(); ctx.arc(0, 0, br, 0, Math.PI*2);
      ctx.strokeStyle = `rgba(220,235,250,${0.3 + rng()*0.25})`;
      ctx.lineWidth = 0.5 + rng() * 0.8;
      ctx.stroke();

      // Single soft highlight — upper-left, diffuse
      const hl = ctx.createRadialGradient(
        -br*0.3, -br*0.35, 0,
        -br*0.2, -br*0.25, br*0.55
      );
      hl.addColorStop(0, `rgba(255,255,255,${0.28 + rng()*0.2})`);
      hl.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.beginPath(); ctx.arc(0, 0, br, 0, Math.PI*2);
      ctx.fillStyle = hl; ctx.fill();

      ctx.restore();
    }

    // ── Water run-off streaks ────────────────
    // Thin irregular paths — some straight, some
    // curved — where water has run down.
    for (let i = 0; i < 55; i++) {
      const x0 = rng() * W;
      const y0 = rng() * H * 0.5;
      const len = 60 + rng() * 180;
      const cx1 = x0 + (rng()-0.5)*30;
      const cy1 = y0 + len * (0.3 + rng()*0.3);
      const x1  = x0 + (rng()-0.5)*24;
      const y1  = y0 + len;
      const a   = 0.08 + rng() * 0.14;

      const g = ctx.createLinearGradient(x0, y0, x1, y1);
      g.addColorStop(0,   'rgba(210,225,240,0)');
      g.addColorStop(0.25,`rgba(220,232,245,${a})`);
      g.addColorStop(0.75,`rgba(200,218,238,${a*0.7})`);
      g.addColorStop(1,   'rgba(200,218,238,0)');

      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.quadraticCurveTo(cx1, cy1, x1, y1);
      ctx.strokeStyle = g;
      ctx.lineWidth = 0.8 + rng() * 2.2;
      ctx.stroke();
    }

    // ── Very fine mist / spray ───────────────
    // Tiny near-invisible dots — simulates spray
    // residue from a pressure washer.
    for (let i = 0; i < 600; i++) {
      const mx = rng() * W;
      const my = rng() * H;
      const mr = 0.5 + rng() * 2;
      ctx.beginPath(); ctx.arc(mx, my, mr, 0, Math.PI*2);
      ctx.fillStyle = `rgba(220,232,245,${0.04 + rng()*0.1})`;
      ctx.fill();
    }

    totalPixels = W * H;
    revealed = 0;
  }

  // Simple seeded PRNG (Mulberry32)
  function seededRand(seed) {
    let s = seed;
    return function() {
      s |= 0; s = s + 0x6D2B79F5 | 0;
      let t = Math.imul(s ^ s >>> 15, 1 | s);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }

  // ── Sponge erase ─────────────────────────
  const RADIUS = 72; // cloth radius in px

  function scrub(x, y) {
    ctx.save();
    ctx.globalCompositeOperation = 'destination-out';

    // Soft eraser — radial gradient for feathered edge
    const grad = ctx.createRadialGradient(x, y, 0, x, y, RADIUS);
    grad.addColorStop(0,   'rgba(0,0,0,1)');
    grad.addColorStop(0.5, 'rgba(0,0,0,0.9)');
    grad.addColorStop(0.85,'rgba(0,0,0,0.4)');
    grad.addColorStop(1,   'rgba(0,0,0,0)');

    ctx.beginPath();
    ctx.arc(x, y, RADIUS, 0, Math.PI * 2);
    ctx.fillStyle = grad;
    ctx.fill();

    ctx.restore();

    // Track rough progress (approximate)
    revealed += Math.PI * RADIUS * RADIUS * 0.7;
    const pct = Math.min(revealed / totalPixels, 1);
    if (pct > 0.03 && hint && !hint.classList.contains('hidden')) {
      hint.classList.add('hidden');
    }
  }

  // ── Pointer events ────────────────────────
  let isPointerDown = false;
  let lastScrubX = null, lastScrubY = null;

  function pointerPos(e) {
    const rect = hero.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return { x: clientX - rect.left, y: clientY - rect.top, cx: clientX, cy: clientY };
  }

  function onMove(e) {
    const { x, y, cx, cy } = pointerPos(e);

    // Move cursor
    cursor.style.left = cx + 'px';
    cursor.style.top  = cy + 'px';

    if (!hasStarted) {
      cursor.classList.add('visible');
    }

    // Scrub on mouse move (no hold needed — just hover & it cleans)
    if (!hasStarted) hasStarted = true;

    // Interpolate for fast sweeps
    if (lastScrubX !== null) {
      const dx = x - lastScrubX;
      const dy = y - lastScrubY;
      const dist = Math.sqrt(dx*dx + dy*dy);
      const steps = Math.max(1, Math.floor(dist / (RADIUS * 0.4)));
      for (let i = 0; i <= steps; i++) {
        const t = steps === 0 ? 0 : i / steps;
        scrub(lastScrubX + dx*t, lastScrubY + dy*t);
      }
    } else {
      scrub(x, y);
    }
    lastScrubX = x;
    lastScrubY = y;
  }

  function onLeave() {
    cursor.classList.remove('visible');
    lastScrubX = null;
    lastScrubY = null;
  }

  hero.addEventListener('mousemove',  onMove);
  hero.addEventListener('touchmove',  onMove, { passive: true });
  hero.addEventListener('mouseleave', onLeave);
  hero.addEventListener('touchend',   onLeave);

  // ── Init ─────────────────────────────────
  function init() {
    ctx = canvas.getContext('2d');
    resize();
    window.addEventListener('resize', resize);
  }

  // No image element needed — CSS background handles the photo
  init();
})();


/* =====================================================
   ORDER FORM — pricing & email submit
   ===================================================== */

// ─ IMPORTANT: replace this with your real orders email ─
const ORDERS_EMAIL = 'orders@wype.co.uk';

const PRICES   = { qty1: 16.00,  qty2: 25.60,  qty3: 56.00  };
const DELIVERY = { qty1: 3.99,   qty2: 0,      qty3: 0      };
const NAMES    = { qty1: 'wype+™ × 1', qty2: 'wype+™ × 2 (Save 20%)', qty3: 'wype+™ × 5 (Save 30%)' };

function changeQty(id, delta) {
  const el  = document.getElementById(id);
  const cur = parseInt(el.textContent) || 0;
  el.textContent = Math.max(0, cur + delta);
  updateTotals();
}

function updateTotals() {
  let sub = 0;
  let del = 0;
  ['qty1','qty2','qty3'].forEach(id => {
    const q = parseInt(document.getElementById(id).textContent) || 0;
    if (q > 0) { sub += q * PRICES[id]; del += q * DELIVERY[id]; }
  });

  const delivery = del;
  const total    = sub + delivery;

  document.getElementById('subtotalVal').textContent = sub === 0 ? '£0.00' : `£${sub.toFixed(2)}`;
  document.getElementById('deliveryVal').textContent =
    sub === 0 ? 'Free over £25' : (delivery === 0 ? 'FREE 🎉' : `£${delivery.toFixed(2)}`);
  document.getElementById('totalVal').textContent   = `£${total.toFixed(2)}`;
  document.getElementById('btnTotal').textContent   = `£${total.toFixed(2)}`;
}

// Pre-select a product when clicking "Add to Order" from product cards
function selectProduct(name) {
  if (name.includes('ClassicWype')) {
    const el = document.getElementById('qty1');
    if (parseInt(el.textContent) === 0) el.textContent = '1';
  } else if (name.includes('DetailWype')) {
    const el = document.getElementById('qty2');
    if (parseInt(el.textContent) === 0) el.textContent = '1';
  } else if (name.includes('Bundle')) {
    const el = document.getElementById('qty3');
    if (parseInt(el.textContent) === 0) el.textContent = '1';
  }
  updateTotals();
}

function submitOrder(e) {
  e.preventDefault();

  // Build order lines
  const lines = [];
  ['qty1','qty2','qty3'].forEach(id => {
    const q = parseInt(document.getElementById(id).textContent) || 0;
    if (q > 0) lines.push(`${q}x ${NAMES[id]} @ £${PRICES[id].toFixed(2)} each`);
  });

  if (lines.length === 0) {
    alert('Please add at least one product to your order.');
    return;
  }

  const firstName = document.getElementById('firstName').value.trim();
  const lastName  = document.getElementById('lastName').value.trim();
  const email     = document.getElementById('email').value.trim();
  const phone     = document.getElementById('phone').value.trim();
  const addr1     = document.getElementById('address1').value.trim();
  const addr2     = document.getElementById('address2').value.trim();
  const city      = document.getElementById('city').value.trim();
  const postcode  = document.getElementById('postcode').value.trim();
  const notes     = document.getElementById('notes').value.trim();

  const sub      = parseFloat(document.getElementById('subtotalVal').textContent.replace('£','')) || 0;
  const delivery = sub >= 25 ? 0 : 3.99;
  const total    = sub + delivery;

  const subject = encodeURIComponent(`New wype Order — ${firstName} ${lastName}`);

  const body = encodeURIComponent(
`NEW ORDER — wype®
=================
Customer: ${firstName} ${lastName}
Email:    ${email}
Phone:    ${phone || 'Not provided'}

DELIVERY ADDRESS:
${addr1}
${addr2 ? addr2 + '\n' : ''}${city}
${postcode}
UK

ORDER ITEMS:
${lines.join('\n')}

Subtotal: £${sub.toFixed(2)}
Delivery: ${delivery === 0 ? 'FREE' : '£' + delivery.toFixed(2)}
TOTAL:    £${total.toFixed(2)}

${notes ? 'Notes: ' + notes : ''}

---
Order placed via wype.co.uk
`);

  // Open mail client — once real email platform is set up, replace with API call
  window.location.href = `mailto:${ORDERS_EMAIL}?subject=${subject}&body=${body}`;

  // Show success message
  setTimeout(() => {
    document.getElementById('orderForm').style.display = 'none';
    const successEl = document.getElementById('orderSuccess');
    successEl.style.display = 'block';
    document.getElementById('successEmail').textContent = email;
  }, 400);
}
