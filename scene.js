// 3D 櫃台：和「3D 甜點店」同一套材質、小熊與甜點。點甜點會放進前面的禮盒。
// 用動態載入，直接點兩下開檔案時也能顯示；3D 載入失敗時會留下靜態圖，仍可下單。
(async () => {
const [THREE, { OrbitControls }, { RoundedBoxGeometry }] = await Promise.all([import('three'), import('three/addons/controls/OrbitControls.js'), import('three/addons/geometries/RoundedBoxGeometry.js')]);
const T = window.QTEX, P = window.QCONFIG.PRODUCTS, canvas = document.getElementById('c'), stage = canvas.parentElement;
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const loadImg = src => new Promise((r, j) => { const i = new Image(); i.onload = () => r(i); i.onerror = j; i.src = src; });
const font = f => Promise.race([document.fonts.load(f, P.map(p => p.name).join('') + '共$0123456789').catch(() => {}), new Promise(r => setTimeout(r, 2500))]);
const [tartI, pudI, lemonI, crustI, logoI] = await Promise.all([T.tart, T.pudding, T.lemon, T.crust, T.logo].map(loadImg));
await Promise.all([font('900 60px "Noto Serif TC"'), font('900 60px "Noto Sans TC"'), font('italic 600 60px "Playfair Display"')]);

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.12;
const scene = new THREE.Scene(); scene.background = new THREE.Color(0xf9e1da);
const camera = new THREE.PerspectiveCamera(32, 1, .1, 60);
const controls = new OrbitControls(camera, canvas); canvas.style.touchAction = 'pan-y';
Object.assign(controls, { enableZoom: false, enablePan: false, enableDamping: true, minAzimuthAngle: -.5, maxAzimuthAngle: .5, minPolarAngle: 1.0, maxPolarAngle: 1.45 });

const mat = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: .75, ...o });
const M = { pink: mat(0xF6D6D1), hot: mat(0xEE9098), brown: mat(0x7A4A36, { roughness: .6 }), white: mat(0xffffff, { roughness: .35 }), cream: mat(0xFDF6EC) };
const mesh = (g, m, x = 0, y = 0, z = 0, parent = scene, cast = true) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = cast; o.receiveShadow = true; parent.add(o); return o; };
const box = (w, h, d, r = .05) => new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2, h / 2, d / 2));
const tex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };

scene.add(new THREE.HemisphereLight(0xfff4ee, 0xe9c9c0, 1.7));
const sun = new THREE.DirectionalLight(0xfff1e0, 2.1); sun.position.set(-4, 7, 7); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 6, bottom: -4, near: 1, far: 20 }); sun.shadow.bias = -.0008; sun.shadow.normalBias = .02; scene.add(sun);

// 牆與地板
const wallT = tex(512, 512, (g, w, h) => { g.fillStyle = '#fdf1ea'; g.fillRect(0, 0, w, h); g.fillStyle = '#f9e1da'; for (let x = 0; x < w; x += 128) g.fillRect(x, 0, 64, h); });
wallT.wrapS = wallT.wrapT = THREE.RepeatWrapping; wallT.repeat.set(12, 1);
mesh(new THREE.PlaneGeometry(26, 14), mat(0xffffff, { map: wallT }), 0, 4, -2.9, scene, false);
const floorT = tex(256, 256, g => { g.fillStyle = '#fff7f1'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#f2c9c3'; g.fillRect(0, 0, 128, 128); g.fillRect(128, 128, 128, 128); });
floorT.wrapS = floorT.wrapT = THREE.RepeatWrapping; floorT.repeat.set(16, 8);
mesh(new THREE.PlaneGeometry(26, 13), mat(0xffffff, { map: floorT }), 0, -1.55, 3, scene, false).rotation.x = -Math.PI / 2;

// 櫃台（檯面在 y=0）
mesh(box(6.6, 1.5, 3, .08), M.pink, 0, -.83, .25); mesh(box(6.8, .1, 3.2, .04), M.brown, 0, -.05, .25);
for (let i = 0; i < 11; i++) mesh(box(.05, 1.1, .03, .01), M.white, -3 + i * .6, -.83, 1.76);

// 甜點
const crust = new THREE.Texture(crustI); crust.colorSpace = THREE.SRGBColorSpace; crust.wrapS = THREE.RepeatWrapping; crust.needsUpdate = true;
const top = img => tex(512, 512, (g, w) => { g.fillStyle = '#d99a52'; g.beginPath(); g.arc(w / 2, w / 2, w / 2, 0, 7); g.fill(); const h = w * img.height / img.width; g.drawImage(img, 0, (w - h) / 2, w, h); });
const tops = { blueberry: top(tartI), lemon: top(lemonI) }, tartG = new THREE.CylinderGeometry(1, .9, .42, 48);
const pudT = new THREE.Texture(pudI); pudT.colorSpace = THREE.SRGBColorSpace; pudT.needsUpdate = true;
const tartM = {}; for (const k in tops) tartM[k] = [mat(0xffffff, { map: crust }), new THREE.MeshBasicMaterial({ map: tops[k], toneMapped: false }), mat(0xc88d4c)];
const pudM = new THREE.SpriteMaterial({ map: pudT, alphaTest: .25, toneMapped: false }), shM = new THREE.MeshBasicMaterial({ color: 0x5a2a1a, transparent: true, opacity: .18, depthWrite: false });
function dessert(id, r) {              // r＝半徑，底部在 y=0
  const g = new THREE.Group();
  if (id === 'pudding') {
    const h = r * 2.1, s = new THREE.Sprite(pudM); s.scale.set(h * pudI.width / pudI.height, h, 1); s.position.y = h / 2; g.add(s);
    mesh(new THREE.CircleGeometry(r * .85, 28), shM, 0, .006, 0, g, false).rotation.x = -Math.PI / 2;
  } else { const m = mesh(tartG, tartM[id] || tartM.lemon, 0, r * .21, 0, g); m.scale.setScalar(r); m.rotation.y = .4; }
  g.userData.id = id; return g;
}
const picks = [], shows = {}, X = [-2.15, 0, 2.15];
P.forEach((p, i) => {
  const x = X[i] ?? 0, z = -.55, hgt = [.42, .62, .42][i] ?? .42;
  mesh(new THREE.CylinderGeometry(.74, .7, .06, 48), M.white, x, hgt, z); mesh(new THREE.CylinderGeometry(.1, .3, hgt, 32), M.white, x, hgt / 2, z);
  for (let k = 0; k < 24; k++) { const a = k / 24 * 6.283; mesh(new THREE.SphereGeometry(.055, 10, 8), k % 2 ? M.white : M.hot, x + Math.cos(a) * .74, hgt - .02, z + Math.sin(a) * .74, scene, false); }
  const d = dessert(p.id, p.id === 'pudding' ? .5 : .58); d.position.set(x, hgt + .03, z); if (p.id !== 'pudding') { d.rotation.x = .32; d.position.y += .15; } scene.add(d); shows[p.id] = d; picks.push(d);
  const tg = tex(512, 230, (g, w, h) => { g.beginPath(); g.roundRect(6, 6, w - 12, h - 12, 40); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 9; g.strokeStyle = '#EE9098'; g.stroke(); g.textAlign = 'center';
    g.fillStyle = '#7A4A36'; g.font = '900 62px "Noto Sans TC","Microsoft JhengHei"'; g.fillText(p.name, w / 2, 92); g.fillStyle = '#C9505F'; g.font = 'italic 600 86px "Playfair Display",Georgia'; g.fillText('$' + p.price, w / 2, 186); });
  const t = mesh(new THREE.PlaneGeometry(1.02, .46), new THREE.MeshBasicMaterial({ map: tg, transparent: true, toneMapped: false }), x, .25, z + .93, scene, false); t.rotation.x = -.25; t.userData.id = p.id; picks.push(t);
});

// 禮盒（4×3 格）
const gift = new THREE.Group(); gift.position.set(0, 0, 1.39); scene.add(gift);
const GW = 1.72, GD = .86, wallH = .2;
mesh(box(GW, .04, GD, .01), M.cream, 0, .02, 0, gift);
for (const s of [-1, 1]) { mesh(box(GW + .05, wallH, .04, .01), M.hot, 0, wallH / 2, s * GD / 2, gift); mesh(box(.04, wallH, GD, .01), M.hot, s * GW / 2, wallH / 2, 0, gift); }
const more = mesh(new THREE.PlaneGeometry(.5, .25), new THREE.MeshBasicMaterial({ transparent: true, toneMapped: false }), GW / 2 + .02, .3, GD / 2 + .06, gift, false); more.visible = false;

// 粉紅熊店員
const bear = new THREE.Group(); bear.position.set(1.08, -.55, -1.95); bear.scale.setScalar(1.45); scene.add(bear);
{ const fur = mat(0xf5a9bb, { roughness: .95 }), lite = mat(0xffe1e8, { roughness: .9 }), dark = mat(0x3a2622, { roughness: .4 });
  const sp = (r, m, x, y, z, a = 1, b = 1, c = 1) => mesh(new THREE.SphereGeometry(r, 28, 20), m, x, y, z, bear).scale.set(a, b, c);
  sp(.5, fur, 0, .55, 0, 1, 1.08, .9); sp(.42, fur, 0, 1.32, .02); sp(.18, lite, 0, 1.24, .36, 1.1, .85, .75); sp(.06, dark, 0, 1.3, .5, 1.2, .85, .8);
  for (const s of [-1, 1]) { const arm = mesh(new THREE.CapsuleGeometry(.12, .3, 8, 16), fur, s * .48, .62, .12, bear); arm.rotation.set(-.5, 0, s * .55);
    sp(.05, dark, s * .15, 1.42, .37); sp(.018, M.white, s * .15 + .015, 1.44, .415); sp(.07, mat(0xff8fa8), s * .27, 1.24, .3, 1, .6, .4); sp(.15, fur, s * .3, 1.66, -.02, 1, 1, .6); sp(.09, lite, s * .3, 1.66, .05, 1, 1, .4);
    mesh(new THREE.ConeGeometry(.11, .22, 16), M.white, s * .12, .96, .36, bear).rotation.z = s * Math.PI / 2; }
  sp(.05, M.white, 0, .96, .38); }

// 牆上圓形招牌與層架
const sign = mesh(new THREE.CylinderGeometry(.5, .5, .08, 64), [M.hot, new THREE.MeshBasicMaterial({ map: tex(512, 512, (g, w) => g.drawImage(logoI, 0, 0, w, w)), toneMapped: false }), M.hot], -1.1, 1.55, -2.8); sign.rotation.set(Math.PI / 2, Math.PI / 2, 0);
for (const s of [-1, 1]) { mesh(box(1.7, .08, .5, .03), M.brown, s * 3.1, 1.55, -2.62);
  for (let i = 0; i < 3; i++) { const d = dessert(s < 0 ? 'pudding' : i % 2 ? 'blueberry' : 'lemon', .2); d.position.set(s * 3.1 - .52 + i * .52, 1.59, -2.55); if (s > 0) d.rotation.x = .5, d.position.y += .1; scene.add(d); } }

// 條紋遮雨棚
const aw = new THREE.Group(); aw.position.set(0, 3.12, -.7); scene.add(aw);
for (let i = 0; i < 24; i++) { const m = new THREE.MeshStandardMaterial({ color: i % 2 ? 0xffffff : 0xEE9098, side: THREE.DoubleSide, roughness: .8 }), x = -5.52 + i * .48;
  mesh(new THREE.PlaneGeometry(.48, 1.5), m, x, 0, 0, aw, false).rotation.x = -1.0; const c = mesh(new THREE.CircleGeometry(.24, 24, Math.PI, Math.PI), m, x, -.405, .632, aw, false); c.scale.y = .9; }

// 購物車 → 禮盒
let packed = [], squash = 0; const hearts = [];
const heartS = new THREE.Shape(); heartS.moveTo(0, -.5); heartS.bezierCurveTo(-1, .2, -.55, .85, 0, .4); heartS.bezierCurveTo(.55, .85, 1, .2, 0, -.5);
const heartG = new THREE.ExtrudeGeometry(heartS, { depth: .2, bevelSize: .06, bevelThickness: .06 });
function pack(cart, anim = true) {
  const want = P.flatMap(p => Array(cart[p.id] || 0).fill(p.id)), n = want.length, prev = pack.n || 0; pack.n = n;
  const pool = [...packed]; packed = [];
  // 每一款至少看得到一個，其餘依數量放，最多 12 格
  const ids = n <= 12 ? want : P.flatMap(p => Array(cart[p.id] ? Math.max(1, Math.floor(cart[p.id] / n * 12)) : 0).fill(p.id)).slice(0, 12);
  ids.forEach((id, i) => {
    const k = pool.findIndex(o => o.userData.id === id); let o = k >= 0 ? pool.splice(k, 1)[0] : null;
    if (!o) { o = dessert(id, .175); gift.add(o); o.userData.drop = anim && !calm ? 1 : 0; }
    o.position.x = -.62 + (i % 4) * .413; o.position.z = -.26 + Math.floor(i / 4) * .26; o.userData.y = .05; o.position.y = .05 + (o.userData.drop || 0); if (id !== 'pudding') o.rotation.x = .25, o.userData.y = .09; packed.push(o);
  });
  pool.forEach(o => gift.remove(o));
  more.visible = n > ids.length;
  if (more.visible) { more.material.map?.dispose(); more.material.map = tex(256, 128, (g, w, h) => { g.beginPath(); g.roundRect(4, 4, w - 8, h - 8, 60); g.fillStyle = '#C9505F'; g.fill(); g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = '900 66px "Noto Sans TC","Microsoft JhengHei"'; g.fillText('共' + n, w / 2, 88); }); more.material.needsUpdate = true; }
  if (n > prev && anim && !calm) { squash = 1; for (let i = 0; i < 5; i++) { const h = mesh(heartG, i % 2 ? M.hot : M.pink, (Math.random() - .5) * 1.4, .4, 1.2, scene, false); h.scale.setScalar(.09); h.rotation.z = (Math.random() - .5); h.userData.t = 0; hearts.push(h); } }
}
addEventListener('cart', e => pack(e.detail)); pack(window.qCart, false);

// 點選（拖曳不算）
const ray = new THREE.Raycaster(), v = new THREE.Vector2(); let down = null;
const hit = e => { const r = canvas.getBoundingClientRect(); v.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2); ray.setFromCamera(v, camera); let o = ray.intersectObjects(picks, true)[0]?.object; while (o && !o.userData.id) o = o.parent; return o?.userData.id; };
let hover = null;
canvas.addEventListener('pointerdown', e => down = [e.clientX, e.clientY]);
canvas.addEventListener('pointerup', e => { if (down && Math.hypot(e.clientX - down[0], e.clientY - down[1]) < 7) { const id = hit(e); if (id && !document.getElementById('form').hidden) window.qAdd(id); } down = null; });
canvas.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' && !down) { hover = hit(e); canvas.style.cursor = hover ? 'pointer' : 'grab'; } });
canvas.addEventListener('pointerleave', () => hover = null);

function fit() {
  const w = stage.clientWidth, h = stage.clientHeight, a = w / h; renderer.setSize(w, h, false); camera.aspect = a;
  const t = Math.tan(camera.fov * Math.PI / 360), dist = Math.max(5.9 / (2 * t * a), 3.9 / (2 * t)) + .9;
  controls.target.set(0, a < 1 ? .55 : .75, 0); const dir = new THREE.Vector3(0, .4, 1).normalize(); camera.position.copy(controls.target).addScaledVector(dir, dist); camera.updateProjectionMatrix(); controls.update();
}
new ResizeObserver(fit).observe(stage); fit();
let seen = true; new IntersectionObserver(x => seen = x[0].isIntersecting).observe(stage);
const clock = new THREE.Clock(); let first = true;
renderer.setAnimationLoop(() => {
  const dt = Math.min(clock.getDelta(), .05), t = clock.elapsedTime; if (!seen || document.hidden) return;
  if (!calm) { bear.rotation.z = Math.sin(t * 1.6) * .03; squash = Math.max(0, squash - dt * 1.6); bear.position.y = -.55 + Math.abs(Math.sin(squash * Math.PI * 2)) * .22 * squash; }
  for (const id in shows) { const s = shows[id], k = id === hover ? 1.1 : 1; s.scale.lerp(new THREE.Vector3(k, k, k), .18); if (id !== 'pudding' && !calm) s.children[0].rotation.y += dt * .25; }
  packed.forEach(o => { if (o.userData.drop > 0) o.userData.drop = Math.max(0, o.userData.drop - dt * 3); o.position.y = o.userData.y + (o.userData.drop || 0) ** 2; });
  for (let i = hearts.length; i--;) { const h = hearts[i]; h.userData.t += dt; h.position.y += dt * 1.1; h.rotation.y += dt * 3; h.scale.setScalar(.09 * Math.max(0, 1 - h.userData.t / 1.3)); if (h.userData.t > 1.3) { scene.remove(h); hearts.splice(i, 1); } }
  controls.update(); renderer.render(scene, camera);
  if (first) { first = false; canvas.classList.add('on'); document.getElementById('hint').hidden = false; }
});
})().catch(e => console.warn('3D 場景沒有載入，改用靜態圖', e));
