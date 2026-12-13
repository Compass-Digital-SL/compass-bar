// VERDIGRIS · a fictional cocktail bar, Compass Digital portfolio concept.
// Contacts: the one source of truth. Every [data-config] element on the page is filled from here.
const CONFIG = {
  brand: 'VERDIGRIS',
  whatsapp: '94763651998',
  phone: '+94763651998',
  phoneDisplay: '+94 76 365 1998',
  email: 'info@compassdigital.space',
  address: 'Colombo, Sri Lanka',
};

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const isSmall = () => innerWidth < 768;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const docTop = (el) => el.getBoundingClientRect().top + scrollY;

/* ---------- contacts from CONFIG ---------- */
function applyConfig() {
  $$('[data-config]').forEach((el) => {
    const key = el.dataset.config;
    const toBeAdded = () => { el.textContent = 'To be added'; el.removeAttribute('href'); };
    if (key === 'whatsapp') { if (!CONFIG.whatsapp) return toBeAdded(); el.href = `https://wa.me/${CONFIG.whatsapp}`; el.textContent = CONFIG.phoneDisplay; }
    else if (key === 'phone') { if (!CONFIG.phone) return toBeAdded(); el.href = `tel:${CONFIG.phone}`; el.textContent = CONFIG.phoneDisplay; }
    else if (key === 'email') { if (!CONFIG.email) return toBeAdded(); el.href = `mailto:${CONFIG.email}`; el.textContent = CONFIG.email; }
    else if (key === 'address') { el.textContent = CONFIG.address || 'To be added'; }
  });
}

/* ---------- corner button + full-screen overlay ---------- */
function initMenu() {
  const btn = $('#menuBtn');
  const overlay = $('#overlay');
  const label = $('#menuLabel');
  const links = $$('.overlay-list a');
  let lastFocus = null;

  const open = () => {
    lastFocus = document.activeElement;
    overlay.hidden = false;
    document.body.classList.add('menu-open');
    btn.setAttribute('aria-expanded', 'true');
    label.textContent = 'Close';
    if (!reduce && window.gsap) {
      const cx = innerWidth - 48;
      const r = Math.hypot(innerWidth, innerHeight);
      gsap.fromTo(overlay, { clipPath: `circle(0px at ${cx}px 48px)` }, { clipPath: `circle(${r}px at ${cx}px 48px)`, duration: 0.7, ease: 'power3.out', clearProps: 'clipPath' });
      gsap.fromTo('.overlay-list li', { yPercent: 60, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.6, ease: 'power3.out', stagger: 0.05, delay: 0.12 });
    }
    links[0].focus();
  };
  const close = (restore = true) => {
    overlay.hidden = true;
    document.body.classList.remove('menu-open');
    btn.setAttribute('aria-expanded', 'false');
    label.textContent = 'Menu';
    if (restore && lastFocus) lastFocus.focus();
  };
  btn.addEventListener('click', () => (overlay.hidden ? open() : close()));
  links.forEach((a) => a.addEventListener('click', () => close(false)));
  document.addEventListener('keydown', (e) => {
    if (overlay.hidden) return;
    if (e.key === 'Escape') { e.preventDefault(); close(); }
    if (e.key === 'Tab') {
      const items = [btn, ...$$('a', overlay)];
      const i = items.indexOf(document.activeElement);
      if (e.shiftKey && i <= 0) { e.preventDefault(); items[items.length - 1].focus(); }
      else if (!e.shiftKey && i === items.length - 1) { e.preventDefault(); items[0].focus(); }
    }
  });

  // Progress ring on the button, and which chapter we are in.
  const ring = $('#ringFg');
  const LEN = 182.2;
  const sections = links.map((a) => $(a.getAttribute('href')));
  const onScroll = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    ring.style.strokeDashoffset = String(LEN * (1 - clamp(scrollY / (max || 1))));
    const mid = scrollY + innerHeight * 0.5;
    let here = 0;
    sections.forEach((s, i) => { if (s && docTop(s) <= mid) here = i; });
    links.forEach((a, i) => a.classList.toggle('is-here', i === here));
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

/* ---------- guest list ticket ---------- */
function initTicket() {
  const form = $('#guestForm');
  const f = { name: $('#gName'), night: $('#gNight'), time: $('#gTime'), note: $('#gNote') };
  const t = { name: $('#tName'), night: $('#tNight'), time: $('#tTime'), party: $('#tParty'), seats: $('#tSeats'), note: $('#tNote'), no: $('#tNo') };
  const partyOut = $('#gParty');
  const ticket = $('#ticket');
  const sent = $('#sent');
  let party = 2;

  const today = new Date();
  const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  f.night.min = iso(today);
  const ticketNo = String(Math.floor(1000 + Math.random() * 9000));
  t.no.textContent = ticketNo;

  const nightText = () => {
    if (!f.night.value) return 'Pick a night';
    const d = new Date(`${f.night.value}T00:00:00`);
    return d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
  };
  const seatsText = () => ($('input[name="seats"]:checked').id === 'seatTable' ? 'A table' : 'At the bar');
  const flash = (el) => { el.classList.remove('pulse'); void el.offsetWidth; el.classList.add('pulse'); };
  const set = (el, value) => { if (el.textContent !== value) { el.textContent = value; if (!reduce) flash(el); } };

  const sync = () => {
    const name = f.name.value.trim();
    t.name.textContent = name || 'Your name';
    t.name.classList.toggle('is-empty', !name);
    set(t.night, nightText());
    set(t.time, f.time.value);
    set(t.party, `${party} ${party === 1 ? 'guest' : 'guests'}`);
    set(t.seats, seatsText());
    t.note.textContent = f.note.value.trim() ? `“${f.note.value.trim()}”` : '';
    partyOut.textContent = String(party);
  };
  form.addEventListener('input', sync);
  form.addEventListener('change', sync);
  $('#partyMinus').addEventListener('click', () => { party = Math.max(1, party - 1); sync(); });
  $('#partyPlus').addEventListener('click', () => { party = Math.min(10, party + 1); sync(); });

  const showErr = (input, errEl, bad) => {
    input.setAttribute('aria-invalid', bad ? 'true' : 'false');
    errEl.hidden = !bad;
    if (bad) input.setAttribute('aria-describedby', errEl.id); else input.removeAttribute('aria-describedby');
    return bad;
  };

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const badName = showErr(f.name, $('#gNameErr'), !f.name.value.trim());
    const badNight = showErr(f.night, $('#gNightErr'), !f.night.value || f.night.value < f.night.min);
    if (badName) return f.name.focus();
    if (badNight) return f.night.focus();

    const lines = [
      `Hello Compass Digital, I'd like a guest list spot at ${CONFIG.brand} (your concept bar page).`,
      `Name: ${f.name.value.trim()}`,
      `Night: ${nightText()}`,
      `Arriving around: ${f.time.value}`,
      `Party: ${party}`,
      `Seats: ${seatsText()}`,
    ];
    if (f.note.value.trim()) lines.push(`Note: ${f.note.value.trim()}`);
    lines.push(`Ticket no. ${ticketNo}`);
    const msg = lines.join('\n');
    const wa = $('#sendWa');
    const mail = $('#sendMail');
    if (CONFIG.whatsapp) wa.href = `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(msg)}`; else wa.hidden = true;
    if (CONFIG.email) mail.href = `mailto:${CONFIG.email}?subject=${encodeURIComponent(`Guest list request · ${CONFIG.brand} · No. ${ticketNo}`)}&body=${encodeURIComponent(msg)}`; else mail.hidden = true;

    ticket.classList.add('is-torn');
    const reveal = () => { sent.hidden = false; $('#sentTitle').focus({ preventScroll: true }); sent.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'nearest' }); };
    if (reduce) reveal(); else setTimeout(reveal, 650);
  });

  $('#editTicket').addEventListener('click', () => {
    ticket.classList.remove('is-torn');
    sent.hidden = true;
    f.name.focus();
  });
  sync();
}

/* ---------- flat motion (no WebGL): scroll moves into each photo ---------- */
function initFlatMotion() {
  if (reduce || !window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);
  $$('.ch-photo img, .night img').forEach((img) => {
    gsap.fromTo(img, { scale: 1 }, { scale: 1.22, ease: 'none', scrollTrigger: { trigger: img.parentElement, start: 'top bottom', end: 'bottom top', scrub: 0.6 } });
  });
  gsap.from('.door-inner > *', { y: 24, opacity: 0, duration: 0.8, ease: 'power3.out', stagger: 0.08 });
}

/* ---------- 3D: type through depth ---------- */
const COLORS = { ground: 0x06201f, copper: 0xd9824a, text: '#EAF2EE', text2: '#A9C7C0', text3: '#7FA39B', copperCss: '#D9824A' };
const IMG = (id, w, h) => `https://images.unsplash.com/photo-${id}?w=${w}&h=${h}&q=70&auto=format&fit=crop`;
const PHOTOS = {
  backbar: IMG('1758247706694-7830caadea8d', 1600, 1000),
  pour: IMG('1470337458703-46ad1756a187', 1600, 1000),
  nights: [
    IMG('1779635593390-8b478382885f', 800, 1100),
    IMG('1778008543177-2dcca3697693', 800, 1100),
    IMG('1568644396922-5c3bfae12521', 800, 1100),
    IMG('1739295194982-48c86939c1d8', 800, 1100),
  ],
};
const DRIFT_WORDS = [
  ['STIR', -9, -3.6, 1.6, 'body'], ['STRAIN', -14, 3.8, -1.4, 'body'], ['BITTER', -19, -4.4, 2.2, 'display'],
  ['LOW LIGHT', -24, 4.2, 1.9, 'body'], ['ICE', -33, -3.8, -1.8, 'display'], ['PEEL', -48, 4.6, 2.4, 'body'],
  ['CITRUS', -58, -5, -2.2, 'display'], ['SMOKE', -72, 5, 2.6, 'body'], ['SALT', -84, -4.6, -2.4, 'display'],
  ['AFTER DARK', -96, 4.4, 3, 'body'], ['LAST CALL', -116, -4.8, -2.6, 'display'], ['TWELVE STEPS UP', -137, 0, 2.8, 'body'],
];
const Z = { start: 6, word: -4, photo: -30, glass: -44, pourBack: -54, drink0: -52, drinkGap: 6.5, night0: -100, nightGap: 9, end: -142 };

function canUse3D() {
  if (reduce) return false;
  if ((navigator.hardwareConcurrency || 8) <= 2) return false;
  try {
    const c = document.createElement('canvas');
    return !!(window.WebGL2RenderingContext && c.getContext('webgl2'));
  } catch { return false; }
}

function textCanvas(lines, opts = {}) {
  const pad = 40;
  const scale = 2;
  const c = document.createElement('canvas');
  const g = c.getContext('2d');
  const measure = () => lines.map((l) => { g.font = `${l.weight || 400} ${l.size * scale}px ${l.font}`; g.letterSpacing = `${(l.spacing || 0) * scale}px`; return g.measureText(l.text).width; });
  const widths = measure();
  const w = Math.ceil(Math.max(...widths) + pad * 2 * scale);
  const h = Math.ceil(lines.reduce((s, l) => s + l.size * scale * (l.lh || 1.2), 0) + pad * 2 * scale * 0.6);
  c.width = w; c.height = h;
  let y = pad * scale * 0.6;
  lines.forEach((l) => {
    g.font = `${l.weight || 400} ${l.size * scale}px ${l.font}`;
    g.fillStyle = l.color;
    g.textBaseline = 'top';
    g.letterSpacing = `${(l.spacing || 0) * scale}px`;
    const x = opts.align === 'center' ? (w - g.measureText(l.text).width) / 2 : pad * scale;
    g.fillText(l.text, x, y);
    y += l.size * scale * (l.lh || 1.2);
  });
  return c;
}

async function start3D() {
  const T = await import('three');
  await Promise.all([document.fonts.load('120px "Limelight"'), document.fonts.load('500 60px "Outfit"')]).catch(() => {});
  if (!window.gsap || !window.ScrollTrigger) throw new Error('GSAP missing');
  gsap.registerPlugin(ScrollTrigger);

  const canvas = $('#scene');
  const small = isSmall();
  const renderer = new T.WebGLRenderer({ canvas, antialias: !small, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 1.5 : 2));
  renderer.setSize(innerWidth, innerHeight, false);
  renderer.setClearColor(COLORS.ground, 1);
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new T.Scene();
  scene.fog = new T.FogExp2(COLORS.ground, small ? 0.045 : 0.036);
  const pmrem = new T.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new T.RoomEnvironment(), 0.04).texture;
  pmrem.dispose();

  const camera = new T.PerspectiveCamera(small ? 62 : 48, innerWidth / innerHeight, 0.1, 220);
  camera.position.set(0, 0, Z.start);
  scene.add(new T.AmbientLight(0x2a6f68, 0.7));
  const warm = new T.PointLight(COLORS.copper, 40, 30, 2);
  warm.position.set(2.5, 3.5, Z.glass + 3);
  scene.add(warm);
  const rim = new T.DirectionalLight(0x9fe3d6, 1.2);
  rim.position.set(-4, 6, Z.glass - 6);
  scene.add(rim);

  const anis = renderer.capabilities.getMaxAnisotropy();
  const loader = new T.TextureLoader();
  loader.setCrossOrigin('anonymous');
  const fades = []; // planes that fade as the camera reaches them

  const textPlane = (canvasEl, height, opacity = 1) => {
    const tex = new T.CanvasTexture(canvasEl);
    tex.colorSpace = T.SRGBColorSpace;
    tex.anisotropy = anis;
    const mat = new T.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, opacity });
    const mesh = new T.Mesh(new T.PlaneGeometry(height * (canvasEl.width / canvasEl.height), height), mat);
    mesh.userData.baseOpacity = opacity;
    fades.push(mesh);
    scene.add(mesh);
    return mesh;
  };
  const photoPlane = (url, w, h, opacity = 1, tint = 0xffffff) => {
    const mat = new T.MeshBasicMaterial({ color: 0x0c2e2c, transparent: true, opacity });
    const mesh = new T.Mesh(new T.PlaneGeometry(w, h), mat);
    loader.load(url, (tex) => { tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = anis; mat.map = tex; mat.color.set(tint); mat.needsUpdate = true; });
    mesh.userData.baseOpacity = opacity;
    fades.push(mesh);
    scene.add(mesh);
    return mesh;
  };

  // Hero word, in depth
  const hero = textPlane(textCanvas([{ text: 'VERDIGRIS', size: 150, font: '"Limelight"', color: COLORS.copperCss, spacing: 6 }], { align: 'center' }), small ? 1.1 : 1.9);
  hero.position.set(0, small ? 1.6 : 0.9, Z.word);
  const heroSub = textPlane(textCanvas([{ text: 'TWELVE STEPS DOWN', size: 46, font: '"Outfit"', weight: 500, color: COLORS.text3, spacing: 14 }], { align: 'center' }), small ? 0.32 : 0.42, 0.9);
  heroSub.position.set(0, (small ? 1.6 : 0.9) - (small ? 0.85 : 1.4), Z.word - 0.6);

  // Drift words
  DRIFT_WORDS.forEach(([word, z, x, y, kind]) => {
    const disp = kind === 'display';
    const m = textPlane(textCanvas([{ text: word, size: disp ? 120 : 64, font: disp ? '"Limelight"' : '"Outfit"', weight: disp ? 400 : 500, color: disp ? COLORS.text2 : COLORS.text3, spacing: disp ? 4 : 16 }]), disp ? 1.2 : 0.55, disp ? 0.55 : 0.7);
    m.position.set(small ? x * 0.45 : x, small ? y * 1.2 : y, z);
    m.rotation.y = -Math.sign(x) * 0.35;
  });

  // The back bar photo: the camera flies into it and through it
  const backbar = photoPlane(PHOTOS.backbar, small ? 13 : 22, small ? 8.1 : 13.75);
  backbar.position.set(0, 0, Z.photo);
  const frame = new T.LineSegments(new T.EdgesGeometry(new T.PlaneGeometry(small ? 13.4 : 22.6, small ? 8.5 : 14.35)), new T.LineBasicMaterial({ color: COLORS.copper, transparent: true, opacity: 0.7 }));
  frame.position.copy(backbar.position);
  frame.position.z += 0.01;
  scene.add(frame);

  // Behind the glass, so the refraction has something to bend
  const pourBack = photoPlane(PHOTOS.pour, small ? 12 : 18, small ? 7.5 : 11.25, 0.6, 0x8c8c8c);
  pourBack.position.set(small ? 0 : -1.2, 0.3, Z.pourBack);

  // The glass, the drink, the ice, the peel, the pour
  const glass = new T.Group();
  const gx = small ? 0 : -1.7;
  const gy = small ? 0.15 : -1.05;
  glass.position.set(gx, gy, Z.glass);
  scene.add(glass);
  const V = (x, y) => new T.Vector2(x, y);
  const glassGeo = new T.LatheGeometry([V(0, 0), V(0.92, 0), V(0.98, 0.04), V(1.05, 1.86), V(1.02, 1.9), V(0.98, 1.88), V(0.92, 0.32), V(0, 0.3)], 96);
  const glassMat = new T.MeshPhysicalMaterial({ color: 0xffffff, metalness: 0, roughness: 0.03, transmission: 1, thickness: 0.6, ior: 1.52, envMapIntensity: 1.4, clearcoat: 1, clearcoatRoughness: 0.05, specularIntensity: 1, attenuationColor: new T.Color(0xc9f2ea), attenuationDistance: 3 });
  glass.add(new T.Mesh(glassGeo, glassMat));
  const liquidMat = new T.MeshPhysicalMaterial({ color: 0xb85b22, roughness: 0.18, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.08, emissive: 0x3a1404, emissiveIntensity: 0.5 });
  const liquid = new T.Mesh(new T.LatheGeometry([V(0, 0), V(0.905, 0), V(0.955, 1), V(0, 1)], 64), liquidMat);
  liquid.position.y = 0.32;
  liquid.scale.y = 0.001;
  glass.add(liquid);
  const ice = new T.Mesh(new T.BoxGeometry(0.86, 0.86, 0.86, 2, 2, 2), new T.MeshPhysicalMaterial({ color: 0xdcf4f1, roughness: 0.08, clearcoat: 1, envMapIntensity: 1.6, emissive: 0x0d2b28, emissiveIntensity: 0.4 }));
  ice.position.set(0.05, 0.76, 0);
  ice.rotation.set(0.12, 0.5, 0.08);
  glass.add(ice);
  const peel = new T.Mesh(new T.TorusGeometry(0.42, 0.055, 10, 40, Math.PI * 1.1), new T.MeshStandardMaterial({ color: 0xe8782a, roughness: 0.45, emissive: 0x5a2200, emissiveIntensity: 0.4 }));
  peel.position.set(0.35, 1.98, 0.1);
  peel.rotation.set(-1.2, 0.4, 0.6);
  peel.scale.setScalar(0.001);
  glass.add(peel);
  const stream = new T.Mesh(new T.CylinderGeometry(0.035, 0.05, 1, 12, 1, true), liquidMat);
  stream.position.set(0.1, 4, 0);
  stream.visible = false;
  glass.add(stream);
  const coaster = new T.Mesh(new T.CylinderGeometry(1.5, 1.5, 0.05, 64), new T.MeshStandardMaterial({ color: 0x5a3018, roughness: 0.35, metalness: 0.7, emissive: 0x1a0904, emissiveIntensity: 0.4 }));
  coaster.position.y = -0.03;
  glass.add(coaster);

  // The list: drink names as planes in depth
  const drinkEls = $$('.drinks li');
  const drinkPlanes = drinkEls.map((li, i) => {
    const name = $('h3', li).textContent;
    const desc = $('p', li).textContent;
    const m = textPlane(textCanvas([
      { text: name, size: 110, font: '"Limelight"', color: COLORS.copperCss, lh: 1.15 },
      { text: desc, size: 38, font: '"Outfit"', color: COLORS.text2, lh: 1.4 },
      { text: 'SAMPLE MENU', size: 22, font: '"Outfit"', weight: 500, color: COLORS.text3, spacing: 8 },
    ]), small ? 0.95 : 1.5);
    const side = i % 2 ? 1 : -1;
    m.position.set(side * (small ? 0.4 : 2.6), small ? 0.9 : (i % 2 ? 0.6 : -0.2), Z.drink0 - i * Z.drinkGap);
    m.rotation.y = small ? 0 : -side * 0.22;
    return m;
  });

  // Nights: photos in depth
  const nightCaps = $$('.night figcaption').map((c) => c.textContent);
  const nightPlanes = PHOTOS.nights.map((url, i) => {
    const side = i % 2 ? 1 : -1;
    const m = photoPlane(url, small ? 3 : 4.2, small ? 4.125 : 5.775);
    m.position.set(side * (small ? 0.9 : 2.5), small ? 0.6 : 0, Z.night0 - i * Z.nightGap);
    m.rotation.y = small ? 0 : -side * 0.18;
    return m;
  });

  // Dust in the light
  const N = small ? 500 : 1100;
  const pos = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) { pos[i * 3] = (Math.random() - 0.5) * 24; pos[i * 3 + 1] = (Math.random() - 0.5) * 14; pos[i * 3 + 2] = 8 - Math.random() * 160; }
  const dustGeo = new T.BufferGeometry();
  dustGeo.setAttribute('position', new T.BufferAttribute(pos, 3));
  const dust = new T.Points(dustGeo, new T.PointsMaterial({ color: 0xf0a877, size: 0.045, transparent: true, opacity: 0.55, depthWrite: false, blending: T.AdditiveBlending }));
  scene.add(dust);

  // Scroll → camera depth. Key points tie a section edge to a camera z.
  const sec = { door: $('#door'), backbar: $('#backbar'), pour: $('#pour'), list: $('#list'), nights: $('#nights'), guest: $('#guestlist') };
  let keys = [];
  const measure = () => {
    const vh = innerHeight;
    const top = (el) => docTop(el);
    const bottom = (el) => docTop(el) + el.offsetHeight - vh;
    keys = [
      [0, Z.start],
      [top(sec.backbar) - vh * 0.4, Z.word - 5],
      [top(sec.pour) - vh * 0.1, Z.glass + 6.5],
      [bottom(sec.pour), Z.glass + 5.2],
      [bottom(sec.list), Z.drink0 - (drinkEls.length - 1) * Z.drinkGap - 1],
      [bottom(sec.nights), Z.night0 - (PHOTOS.nights.length - 1) * Z.nightGap - 3],
      [top(sec.guest), Z.end],
    ];
    pourRange = [top(sec.pour) + vh * 0.2, bottom(sec.pour) - vh * 0.1];
    shadeRange = [bottom(sec.nights) - vh * 0.2, top(sec.guest) + vh * 0.1];
  };
  let pourRange = [0, 1];
  let shadeRange = [0, 1];
  const zAt = (y) => {
    if (y <= keys[0][0]) return keys[0][1];
    for (let i = 1; i < keys.length; i++) {
      if (y <= keys[i][0]) { const [y0, z0] = keys[i - 1]; const [y1, z1] = keys[i]; return lerp(z0, z1, clamp((y - y0) / ((y1 - y0) || 1))); }
    }
    return keys[keys.length - 1][1];
  };

  // Pointer: the room leans a little; dragging in the pour chapter turns the glass
  const pointer = { x: 0, y: 0 };
  let spin = 0; let spinVel = 0.004; let dragging = false; let lastX = 0;
  addEventListener('pointermove', (e) => { pointer.x = (e.clientX / innerWidth) * 2 - 1; pointer.y = (e.clientY / innerHeight) * 2 - 1; }, { passive: true });
  const pourEl = sec.pour;
  pourEl.addEventListener('pointerdown', (e) => { if (e.target.closest('a, button, input')) return; dragging = true; lastX = e.clientX; });
  addEventListener('pointermove', (e) => { if (!dragging) return; spinVel = (e.clientX - lastX) * 0.006; spin += spinVel; lastX = e.clientX; }, { passive: true });
  addEventListener('pointerup', () => { dragging = false; });
  addEventListener('pointercancel', () => { dragging = false; });

  const shade = $('#stageShade');
  const pourPct = $('#pourPct');
  const nightCap = $('#nightCap');
  let camZ = Z.start;
  let fill = 0;
  let lastPct = -1; let lastDrink = -1; let lastNight = -1; let shadeOn = 0;

  const resize = () => {
    renderer.setSize(innerWidth, innerHeight, false);
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
    measure();
  };
  addEventListener('resize', resize);
  ScrollTrigger.addEventListener('refresh', measure);

  const clock = new T.Clock();
  const tick = () => {
    const dt = Math.min(clock.getDelta(), 0.05);
    const t = clock.elapsedTime;
    const y = scrollY;
    const targetZ = zAt(y);
    camZ = lerp(camZ, targetZ, 1 - Math.pow(0.0015, dt));
    camera.position.set(lerp(camera.position.x, pointer.x * 0.5, 0.05), lerp(camera.position.y, -pointer.y * 0.3, 0.05), camZ);
    camera.lookAt(camera.position.x * 0.4, camera.position.y * 0.4, camZ - 10);

    // fade anything the camera is about to pass through
    for (const m of fades) {
      const d = m.position.z - camZ; // negative = ahead
      const ahead = clamp((-d - 0.4) / 2.6);
      m.material.opacity = m.userData.baseOpacity * ahead;
      m.visible = ahead > 0.001;
    }
    frame.material.opacity = 0.7 * clamp((camZ - Z.photo - 0.4) / 2.6);
    frame.visible = camZ > Z.photo + 0.4;
    // opaque while the glass refracts it, see-through once the camera has passed the glass
    const solid = camZ > Z.glass + 1;
    if (pourBack.material.transparent === solid) { pourBack.material.transparent = !solid; pourBack.material.needsUpdate = true; }

    // pour
    const target = clamp((y - pourRange[0]) / ((pourRange[1] - pourRange[0]) || 1));
    fill = lerp(fill, target, 0.12);
    liquid.scale.y = Math.max(0.001, fill * 1.42);
    const top = 0.32 + fill * 1.42;
    ice.position.y = Math.max(0.76, top - 0.34) + Math.sin(t * 1.6) * 0.012 * (fill > 0.4 ? 1 : 0);
    const pouring = fill > 0.02 && fill < 0.95 && Math.abs(target - fill) > 0.002;
    stream.visible = pouring || (target > 0.02 && target < 0.95);
    if (stream.visible) { const len = 6.2 - top; stream.scale.y = len; stream.position.y = top + len / 2; stream.position.x = 0.1 + Math.sin(t * 9) * 0.008; }
    peel.scale.setScalar(Math.max(0.001, clamp((fill - 0.9) / 0.1)));
    const pct = Math.round(target * 100);
    if (pct !== lastPct) { pourPct.textContent = String(pct); lastPct = pct; }
    if (!dragging) { spinVel *= 0.95; spin += spinVel + 0.0025; }
    glass.rotation.y = spin;
    glass.rotation.x = lerp(glass.rotation.x, pointer.y * 0.06, 0.05);
    glass.visible = camZ > Z.glass + 1.4;
    warm.intensity = 30 + Math.sin(t * 2.1) * 3 + fill * 18;

    // which drink and which night are nearest ahead
    let di = -1; let best = 99;
    drinkPlanes.forEach((m, i) => { const d = camZ - m.position.z; if (d > 0.4 && d < best) { best = d; di = i; } });
    if (best > Z.drinkGap * 1.6) di = -1;
    if (di !== lastDrink) { drinkEls.forEach((li, i) => li.classList.toggle('is-now', i === di)); lastDrink = di; }
    let ni = -1; best = 99;
    nightPlanes.forEach((m, i) => { const d = camZ - m.position.z; if (d > 0.4 && d < best) { best = d; ni = i; } });
    if (best > Z.nightGap * 1.5) ni = -1;
    if (ni !== lastNight) { nightCap.textContent = ni >= 0 ? nightCaps[ni] : ''; nightCap.style.visibility = ni >= 0 ? 'visible' : 'hidden'; lastNight = ni; }

    dust.rotation.z = Math.sin(t * 0.05) * 0.05;
    dust.position.y = Math.sin(t * 0.2) * 0.1;

    const s = clamp((y - shadeRange[0]) / ((shadeRange[1] - shadeRange[0]) || 1)) * 0.86;
    if (Math.abs(s - shadeOn) > 0.002) { shade.style.opacity = s.toFixed(3); shadeOn = s; }
    if (shadeOn < 0.85 || Math.abs(targetZ - camZ) > 0.01) renderer.render(scene, camera);
  };

  document.documentElement.classList.add('has3d');
  measure();
  ScrollTrigger.refresh();
  renderer.setAnimationLoop(tick);
  gsap.from(hero.position, { z: Z.word - 14, duration: 1.4, ease: 'power3.out' });
  gsap.from('.door-inner > *', { y: 24, opacity: 0, duration: 0.8, ease: 'power3.out', stagger: 0.08, delay: 0.2 });
  // poster for the designed still: ?poster in the URL downloads the first frame
  if (location.search.includes('poster')) setTimeout(() => { renderer.render(scene, camera); const a = document.createElement('a'); a.download = 'scene-poster.webp'; a.href = canvas.toDataURL('image/webp', 0.82); a.click(); }, 2500);
}

function boot() {
  document.documentElement.classList.add('js');
  applyConfig();
  initMenu();
  initTicket();
  if (canUse3D()) {
    start3D().catch((err) => {
      console.warn('3D scene unavailable, showing the still version.', err);
      document.documentElement.classList.remove('has3d');
      initFlatMotion();
    });
  } else {
    initFlatMotion();
  }
}

boot();
