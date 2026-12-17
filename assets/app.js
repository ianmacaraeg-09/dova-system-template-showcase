const TEMPLATES = [
  { id: 'ems', name: 'People & Payroll', url: 'demos/ems/', minVw: 720,
    desc: 'Employee records, attendance, leave, Philippine payroll, loans, company files and reports.',
    tags: ['Payroll engine', 'Leave approvals', 'Excel import', 'Roles'],
    views: [['Administrator', 'demos/ems/?role=admin'], ['Employee', 'demos/ems/?role=employee'], ['Support', 'demos/ems/?role=support']],
    note: 'Three roles to switch between. Sample company: Acme Group Holdings.' },
  { id: 'enrollment', name: 'School Enrollment', url: 'demos/enrollment/',
    desc: 'Public school website with online application and tracking, plus staff review, sections, fees and receipts.',
    tags: ['Online application', 'Enrollment rules', 'Fees & receipts', 'Sections'],
    views: [['School website', 'demos/enrollment/#/'], ['Apply', 'demos/enrollment/#/apply'], ['Track', 'demos/enrollment/#/track'], ['Staff system', 'demos/enrollment/#/app']],
    note: 'The public site and the staff system share one set of settings.' },
  { id: 'clinic', name: 'Clinic Operations', url: 'demos/clinic/',
    desc: 'One live day sheet for bookings and payments, an aging unpaid list and an AI payment inbox.',
    tags: ['Day sheet', 'Unpaid list', 'AI payment inbox', 'Phone view'],
    views: [['Day sheet', 'demos/clinic/#/app'], ['Unpaid list', 'demos/clinic/#/app/unpaid'], ['Payment inbox', 'demos/clinic/#/app/inbox'], ['Doctor quick view', 'demos/clinic/#/app/quick'], ['Patient booking', 'demos/clinic/#/book']],
    note: 'Staff confirm every AI-proposed payment match. Nothing is recorded by itself.' },
  { id: 'hospitality', name: 'Hotel & Café', url: 'demos/hospitality/', minVw: 470,
    desc: 'Guest booking site, reservations, rack chart, point of sale with room charges, inventory, HR and payroll.',
    tags: ['Booking engine', 'Rack chart', 'POS + room charge', 'Multi-property'],
    views: [['Guest website', 'demos/hospitality/#/'], ['Book a stay', 'demos/hospitality/#/book'], ['Dashboard', 'demos/hospitality/#/app'], ['Rooms', 'demos/hospitality/#/app/rooms'], ['Point of sale', 'demos/hospitality/#/app/pos']],
    note: 'Sample group: Harbor Crest, with a hotel, a resort and a café.' },
  { id: 'pos', name: 'Shop POS', url: 'demos/pos/', mobile: true,
    desc: 'Offline-first till and inventory for small shops. Tingi selling, GCash/Maya, credit, drawer readings.',
    tags: ['Works offline', 'Installable', 'Credit ledger', 'X / Z readings'],
    views: [['Till', 'demos/pos/']],
    note: 'Sign in with <code>Owner 1234</code> or <code>Cashier 0000</code>. Best seen on a phone.' }
];

const $ = (s) => document.querySelector(s);
const rail = $('.rail'), frame = $('#frame'), vp = $('#viewport'), loading = $('#loading');
let current = null, curView = 0;

// Build the rail
TEMPLATES.forEach((t, i) => {
  const b = document.createElement('button');
  b.className = 'tab'; b.setAttribute('role', 'tab'); b.dataset.id = t.id;
  b.innerHTML = `<span class="no">0${i + 1}</span><span class="nm">${t.name}</span>
    <span class="more"><div><p class="desc">${t.desc}</p><ul class="tags">${t.tags.map((x) => `<li>${x}</li>`).join('')}</ul></div></span>`;
  b.addEventListener('click', () => select(t.id));
  rail.appendChild(b);
});

// Scale the iframe so the demo renders at a real screen size inside any container
function fit() {
  const t = TEMPLATES.find((x) => x.id === current); if (!t) return;
  const w = vp.clientWidth, h = vp.clientHeight;
  const small = w < 640;
  // phone-sized demo on a wide screen: show it as a centred phone
  const phone = !!t.mobile && !small;
  vp.classList.toggle('phone', phone);
  let vw, s, left = 0;
  // real size where the demo fits a phone (text stays readable); scale down only as far as a wider demo needs
  if (small) { vw = Math.max(w, t.minVw || 0); s = w / vw; }
  else if (phone) { vw = 390; s = Math.min(h / 800, w / 390); left = (w - vw * s) / 2; }
  else { vw = w < 980 ? 820 : 1280; s = w / vw; }
  frame.style.width = vw + 'px';
  frame.style.height = h / s + 'px';
  frame.style.left = left + 'px';
  frame.style.transform = `scale(${s})`;
}
new ResizeObserver(fit).observe(vp);

const noHash = (s) => (s || '').split('#')[0];
function load(src) {
  const prev = frame.getAttribute('src');
  const hashOnly = prev && noHash(prev) === noHash(src) && frame.classList.contains('ready');
  const show = () => { frame.classList.add('ready'); loading.classList.add('off'); };
  if (hashOnly) {
    // Same page, different #route: the browser won't fire another load event, so just switch the route
    frame.setAttribute('src', src); show();
    try { frame.contentWindow.location.hash = src.split('#')[1] || ''; } catch (e) {}
  } else {
    loading.classList.remove('off'); frame.classList.remove('ready');
    frame.onload = show;
    frame.src = src;
  }
  $('#url').textContent = location.host + '/' + src.replace(/^\.?\//, '');
  $('#open').href = src;
}

function select(id, scroll) {
  const t = TEMPLATES.find((x) => x.id === id); if (!t) return;
  current = id; curView = 0;
  rail.querySelectorAll('.tab').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.id === id)));
  const sel = rail.querySelector('.tab[aria-selected=true]');
  if (sel && rail.scrollWidth > rail.clientWidth) rail.scrollTo({ left: sel.offsetLeft - 12, behavior: 'smooth' });
  document.querySelectorAll('.chip').forEach((c) => c.classList.toggle('on', c.dataset.pick === id));
  const v = $('#views'); v.innerHTML = '';
  t.views.forEach(([label, src], i) => {
    const b = document.createElement('button');
    b.textContent = label; b.setAttribute('aria-pressed', String(i === 0));
    b.addEventListener('click', () => {
      v.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', 'false'));
      b.setAttribute('aria-pressed', 'true'); load(src);
    });
    v.appendChild(b);
  });
  v.style.display = t.views.length > 1 ? '' : 'none';
  $('#note').innerHTML = t.note + (t.id === 'ems' && innerWidth < 640 ? ' Built for a laptop, so it is shown scaled down here.' : '');
  fit(); load(t.views[0][1]);
  if (scroll) $('#stage').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

document.querySelectorAll('.chip').forEach((c) => c.addEventListener('click', () => select(c.dataset.pick, true)));

// Defer the first demo load until the stage is near the viewport
select('clinic');
frame.removeAttribute('src');
loading.classList.remove('off');
const first = new IntersectionObserver((es) => {
  if (es.some((e) => e.isIntersecting)) { first.disconnect(); load(TEMPLATES.find((x) => x.id === current).views[curView][1]); }
}, { rootMargin: '300px' });
first.observe($('#stage'));

// Reveal on scroll
const els = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0.12 });
  els.forEach((el, i) => { el.style.transitionDelay = (i % 3) * 80 + 'ms'; io.observe(el); });
} else els.forEach((el) => el.classList.add('in'));
