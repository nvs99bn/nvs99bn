import { mobileQuality } from './render-quality.js';
import { workflow } from './workflow.js';
import { createMobileScene } from './mobile-scene.js';
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
const canvas = document.querySelector('#visual canvas'),
  host = canvas.parentElement;
const compact = matchMedia('(pointer: coarse), (max-width: 820px)').matches;
const gl = canvas.getContext('webgl2', { antialias: true, alpha: true });
if (gl) requestAnimationFrame(studio);
else {
  canvas.hidden = true;
  document.querySelector('#pause').hidden = true;
}
async function studio() {
  const renderer = new T.WebGLRenderer({ canvas, context: gl, alpha: true, antialias: true });
  const ext = gl.getExtension('WEBGL_debug_renderer_info');
  const software =
    ext && /swiftshader|llvmpipe|software/i.test(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL));
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-5, 5, 5, -5, 0.1, 100);
  camera.position.set(5, 7, 16);
  camera.lookAt(0.24, 1.64, 0);
  const root = new T.Group();
  scene.add(root);
  scene.add(new T.HemisphereLight(0xfff2dc, 0xc3b1ae, 2.05));
  const key = new T.DirectionalLight(0xffe1b6, 2.2);
  key.position.set(-5, 9, 4);
  scene.add(key);
  const rim = new T.DirectionalLight(0xffc785, 2.6);
  rim.position.set(3, 5, -4);
  scene.add(rim);
  // The contact shadows rotate with the desk and need no shadow pass.
  const mask = document.createElement('canvas');
  mask.width = mask.height = 128;
  const ctx = mask.getContext('2d'),
    fade = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  fade.addColorStop(0, '#2c1416a8');
  fade.addColorStop(0.62, '#421d2342');
  fade.addColorStop(1, '#421d2300');
  ctx.fillStyle = fade;
  ctx.fillRect(0, 0, 128, 128);
  const shadow = new T.MeshBasicMaterial({
    map: new T.CanvasTexture(mask),
    transparent: true,
    depthWrite: false,
  });
  for (const [x, z, w, d] of [
    [0, 0.35, 9.1, 6.1],
    [3.8, 0.85, 2.2, 2.2],
    [-3.1, 1.88, 2.65, 1.55],
  ]) {
    const surface = new T.Mesh(new T.PlaneGeometry(w, d), shadow);
    surface.rotation.x = -Math.PI / 2;
    surface.position.set(x, -0.065, z);
    root.add(surface);
  }
  const mats = new Map(),
    geos = new Map();
  function part(parent, geo, color, x, y, z) {
    if (!mats.has(color))
      mats.set(
        color,
        compact
          ? new T.MeshPhongMaterial({ color, shininess: 38, specular: 0x282323 })
          : new T.MeshStandardMaterial({
              color,
              roughness: color === accent ? 0.23 : 0.44,
              metalness: color === metal ? 0.52 : 0.05,
            }),
      );
    const m = new T.Mesh(geo, mats.get(color));
    m.position.set(x, y, z);
    parent.add(m);
    return m;
  }
  function box(p, c, x, y, z, w, h, d) {
    const id = [w, h, d].join();
    if (!geos.has(id))
      geos.set(id, new RoundedBoxGeometry(w, h, d, 1, Math.min(0.08, w / 3, h / 3, d / 3)));
    return part(p, geos.get(id), c, x, y, z);
  }
  function disc(p, c, x, y, z, r, h, r2 = r) {
    return part(p, new T.CylinderGeometry(r, r2, h, compact ? 28 : 48), c, x, y, z);
  }
  function group(p, x, y, z) {
    const g = new T.Group();
    g.position.set(x, y, z);
    p.add(g);
    return g;
  }
  const metal = 0xa6a0a6,
    ink = 0x211e25,
    paper = 0xffedd8,
    accent = 0xf3652e;
  await new Promise(requestAnimationFrame);
  const laptop = group(root, 0, 0, -1.35);
  box(laptop, metal, 0, 0.04, 1.65, 6.2, 0.19, 3.65);
  box(laptop, ink, 0, 0.14, 1.19, 5.72, 0.04, 1.91);
  box(laptop, 0x827b77, 0, 0.14, 2.74, 2.28, 0.035, 1.08);
  // One geometry and one draw call for all 64 moving keycaps.
  const keys = new T.InstancedMesh(
    new RoundedBoxGeometry(0.36, 0.09, 0.31, 1, 0.03),
    new T.MeshStandardMaterial({ roughness: 0.58 }),
    64,
  );
  const placement = new T.Matrix4();
  let count = 0;
  for (let row = 0; row < 5; row++)
    for (let col = 0; col < 14; col++) {
      if (row === 4 && col >= 4 && col < 10) continue;
      keys.setMatrixAt(
        count,
        placement.makeTranslation((col - 6.5) * 0.4, 0.195, 0.46 + row * 0.36),
      );
      keys.setColorAt(count, new T.Color(count === 0 ? accent : 0x38343a));
      count++;
    }
  laptop.add(keys);
  let pressed = -1;
  function pressKey(index) {
    if (index === pressed) return;
    for (const i of [pressed, index]) {
      if (i < 0) continue;
      keys.getMatrixAt(i, placement);
      placement.elements[13] = i === index ? 0.137 : 0.195;
      keys.setMatrixAt(i, placement);
    }
    keys.instanceMatrix.needsUpdate = true;
    pressed = index;
  }
  box(laptop, 0x38343a, 0, 0.195, 1.9, 2.35, 0.09, 0.31);
  const lid = group(laptop, 0, 0.16, 0);
  lid.rotation.x = -0.17;
  box(lid, metal, 0, 1.95, 0, 6.18, 3.91, 0.15);
  box(lid, ink, 0, 1.95, 0.05, 6.1, 3.83, 0.095);
  function display(parent, w, h, y, z) {
    const sheet = document.createElement('canvas');
    sheet.width = w < 2 ? 384 : 1024;
    sheet.height = Math.round((sheet.width * h) / w);
    const texture = new T.CanvasTexture(sheet);
    texture.colorSpace = T.SRGBColorSpace;
    const screen = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: texture }));
    parent.add(screen);
    screen.position.set(0, y, z);
    const ctx = sheet.getContext('2d');
    ctx.scale(sheet.width / 1024, sheet.width / 1024);
    texture.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
    return { ctx, texture };
  }
  const main = display(lid, 5.86, 3.48, 1.98, 0.104);
  const phone = group(root, -3.05, 0.18, 1.9);
  phone.rotation.set(-0.16, -0.08, -0.08);
  box(phone, accent, 0, 1.48, 0, 1.54, 3.02, 0.21);
  box(phone, ink, 0, 1.48, 0.08, 1.48, 2.94, 0.11);
  const mobile = display(phone, 1.34, 2.72, 1.48, 0.14);
  const cup = group(root, 3.78, 0, 0.88);
  disc(cup, accent, 0, 0.66, 0, 0.63, 1.32, 0.49);
  disc(cup, paper, 0, 1.315, 0, 0.61, 0.04);
  disc(cup, 0x45261e, 0, 1.34, 0, 0.54, 0.02);
  part(cup, new T.TorusGeometry(0.35, 0.088, 12, 32), accent, 0.62, 0.69, 0);
  for (const [x, a] of [
    [-0.12, 0.42],
    [0.12, -0.42],
  ])
    box(cup, paper, x, 0.73, 0.56, 0.08, 0.58, 0.05).rotation.z = a;
  const steam = [];
  for (let j = 0; j < 3; j++) {
    const curve = new T.CatmullRomCurve3(
      Array.from({ length: 10 }, (_, k) => new T.Vector3(0.055 * Math.sin(k * 0.74), k * 0.083, 0)),
    );
    const line = part(
      cup,
      new T.TubeGeometry(curve, 24, 0.018, 6, false),
      metal,
      (j - 1) * 0.21,
      1.48,
      0,
    );
    line.material = new T.MeshBasicMaterial({ color: 0xa77459, transparent: true, opacity: 0.35 });
    steam.push(line);
  }
  await new Promise(requestAnimationFrame);
  const apps = [
    [
      'Checkout',
      'PAYMENT  /  42',
      'Submit',
      'Retry',
      'Paid',
      ['POST /payments', 'Timeout · retry #42', '1 payment · ID 42'],
    ],
    [
      'Platform sync',
      'PRODUCT  /  07',
      'Shop',
      'Map',
      'ERP',
      ['SKU 07  ·  120,000 ₫  ·  image', 'itemCode  ·  unitPrice', '07  ·  120,000 ₫'],
    ],
    [
      'AI search',
      'DOCUMENTS',
      'Query',
      'Rank',
      'Found',
      ['apply for overtime', 'Keywords + vectors', 'Overtime request'],
    ],
    [
      'AWS & cloud',
      'BILLING',
      'Due',
      'Plan',
      'Sent',
      ['Invoice due Friday', 'Event scheduled', 'Reminder delivered'],
    ],
    [
      'Permissions',
      'MCP  /  ERP',
      'Grant',
      'Read',
      'Denied',
      ['Read-only session', 'Read record  ·  200', 'Edit record  ·  403'],
    ],
    [
      'Văn Sơn',
      'FULL-STACK',
      'Shop',
      'API',
      'ERP',
      ['Commerce integrations', 'Map supported fields', 'Records delivered'],
    ],
    [
      'OneXAPIs',
      'EXPERIENCE',
      '2023',
      '2025',
      '2026',
      ['Joined the team', 'Integration workflows', 'Manufacturing & HR'],
    ],
    [
      'Ask VSean',
      'PORTFOLIO',
      'Ask',
      'Find',
      'Read',
      ['Project question', 'Match project notes', 'Open source note'],
    ],
    [
      'Work with me',
      'VIETNAM',
      'Talk',
      'Map',
      'Build',
      ['Discuss a workflow', 'Map dependencies', 'Test a prototype'],
    ],
    [
      'Manufacturing',
      'SERIALS',
      'Part',
      'Build',
      'Repair',
      ['Part P07 received', 'Unit F42 assembled', 'F42 traced to P07'],
    ],
    [
      'HR & payroll',
      'SHIFT  /  08',
      'Shift',
      'Extra',
      'Review',
      ['Eight-hour shift', 'Overtime added', 'Earnings under review'],
    ],
    [
      'Team chat',
      'INTERNAL',
      'Away',
      'Reply',
      'File',
      ['Away until 14:00', 'Automatic reply', 'Shift report preview'],
    ],
    [
      'Design review',
      'ONEXAPIS',
      'Risk',
      'Split',
      'Test',
      ['Lost payment reply', 'Flutter + Python API', '4 retries · 1 receipt'],
    ],
  ];
  let id = 5,
    step = 0,
    useCatalog = false,
    dirty = true,
    elapsed = 0,
    time = 0,
    last = 0,
    drag,
    angle = 0;
  const models = new Map();
  let devices, model;
  function paint() {
    if ([1, 2, 3, 4, 9, 10, 11, 12].includes(id) && !models.has(id))
      models.set(id, workflow(id, { box, disc, group, shadow }));
    model = models.get(id);
    if (model) {
      canvas.setAttribute(
        'aria-label',
        apps[id][0] +
          ' · ' +
          model.draw(step, useCatalog) +
          '. Illustrative workflow. Drag to rotate.',
      );
      return;
    }
    if (id === 0) {
      devices ??= createMobileScene(shadow, compact && software ? 0.75 : 1);
      devices.draw(3 - step);
      canvas.setAttribute(
        'aria-label',
        (step >= 2 ? 'Flutter apps for iOS and Android · ' : 'Flutter · ') +
          document.querySelector('#trace').textContent +
          '. Illustrative screens. Drag to rotate.',
      );
      return;
    }
    const a = apps[id],
      c = main.ctx,
      m = mobile.ctx;
    const coral = '#ff8852',
      white = '#fff5e9';
    function rect(ctx, x, y, w, h, r, col) {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, r);
      ctx.fill();
    }
    function text(ctx, str, x, y, n, color = white, bold = 600) {
      ctx.fillStyle = color;
      ctx.font = bold + ' ' + n + 'px "Manrope Variable","Segoe UI",sans-serif';
      ctx.fillText(window.localize(str), x, y, Math.max(1, 990 - x));
    }
    function landscape() {
      const sky = c.createLinearGradient(0, 0, 0, 610);
      ['#683441', '#df5740', '#ffac50', '#ffe898', '#ff9148', '#b84431', '#4c2431'].forEach(
        (color, i) => sky.addColorStop([0, 0.19, 0.42, 0.56, 0.57, 0.82, 1][i], color),
      );
      rect(c, 0, 0, 1024, 610, 0, sky);
      function shape(path, color) {
        c.fillStyle = color;
        c.fill(new Path2D(path));
      }
      c.save();
      c.shadowColor = '#ffec9c';
      c.shadowBlur = 80;
      rect(c, 524, 130, 262, 262, 131, '#fff7bb');
      c.restore();
      for (let i = 0; i < 60; i++) {
        const x = (i * 371) % 1024,
          y = 18 + ((i * 137) % 258);
        rect(c, x, y, 16 + (i % 9) * 12, 2 + (i % 4), 4, '#ffefd530');
      }
      shape(
        'M0 198L87 237L137 209L242 267L279 242L400 301L490 318L528 350H0Z M1024 190L940 262L911 240L801 307L704 345H1024Z',
        '#c85636',
      );
      shape(
        'M0 256L109 285L173 318L220 307L387 352H0Z M1024 247L912 292L850 331L755 351H1024Z',
        '#913636',
      );
      for (let i = 0; i < 155; i++) {
        const y = 348 + ((i * 23) % 260);
        rect(
          c,
          655 + Math.sin(i * 8.77) * (y - 290) * 0.72 - (i % 8) * 9,
          y,
          10 + (i % 11) * 8,
          (i % 5) + 1,
          3,
          i % 3 ? '#fff9ad99' : '#ffcb6480',
        );
        rect(c, (i * 137) % 1024, y, 15 + (i % 9) * 8, 2, 1, '#54243240');
      }
      shape(
        'M0 291L106 339L164 351L211 371L320 380L0 384Z M1024 291L956 353L870 370L831 383L1024 383Z',
        '#512432',
      );
      shape(
        'M0 412L166 468L235 520L365 562L470 610H0Z M1024 438L922 489L903 521L799 549L715 610H1024Z',
        '#331e2a',
      );
      c.save();
      c.translate(519 + step * 55, 428);
      shape(
        'M-71 0L73 -5L52 16H-51Z M0 0V-188H5V0Z M-9 -167 Q-28 -76 -65 -13L-9 -19Z M14 -139L71 -16H14Z',
        '#361f27',
      );
      shape('M9 -176L57 -167L9 -154Z', '#fff1c9');
      c.restore();
      for (const [x, y] of [
        [310, 137],
        [413, 113],
        [371, 168],
        [760, 96],
      ]) {
        c.save();
        c.translate(x, y);
        shape('M-24 0Q-6 0 0 9Q10 -4 26 -4Q7 1 0 17Q-9 4 -24 0', '#532730');
        c.restore();
      }
    }
    function phoneMark() {
      m.save();
      m.translate(130, 565);
      m.scale(7.65, 7.65);
      m.fillStyle = '#382720';
      m.fill(
        new Path2D(
          'M3 39C11 28 26 19 33 27C40 35 34 59 35 69C46 45 71 0 91 7C108 14 81 50 51 57L56 48C77 38 89 18 85 18C78 16 55 53 39 88C36 96 25 95 22 87C17 76 27 35 21 37L8 45Z M45 58L54 43L66 44Q59 53 45 58Z',
        ),
      );
      m.fillStyle = '#e56532';
      m.fill(new Path2D('M46 78L84 56L88 65L44 87Z'));
      m.restore();
    }
    if (id === 5) {
      landscape();
    } else {
      const grad = c.createLinearGradient(0, 0, 1024, 610);
      grad.addColorStop(0, '#181923');
      grad.addColorStop(1, '#45282f');
      rect(c, 0, 0, 1024, 610, 0, grad);
      text(c, 'VSEAN   /   ' + window.localize(a[0]).toUpperCase(), 52, 78, 38);
      text(c, '0' + (step + 1) + ' / 03', 807, 77, 36, coral);
      rect(c, 53, 119, 918, 360, 26, '#fff4df');
      text(c, a[2 + step], 96, 251, 84, '#ad381d', 650);
      text(c, a[5][step], 96, 388, 59, '#30202a', 650);
      for (let i = 0; i < 3; i++)
        rect(c, 53 + i * 312, 529, 294, 13, 6, i <= step ? coral : '#ffffff44');
    }
    rect(m, 0, 0, 1024, 2100, 0, '#fff1dd');
    rect(m, 340, 48, 344, 78, 45, '#231d29');
    if (id === 5) {
      phoneMark();
      text(m, 'VSean', 214, 1640, 206, '#3c2321', 700);
    } else {
      text(m, 'VSean', 80, 344, 162, '#3c2321', 700);
      text(m, a[1], 80, 520, 83, '#a44221');
      rect(m, 78, 670, 868, 820, 68, '#f86a35');
      text(m, '0' + (step + 1), 138, 1160, 440, '#fff9ec', 700);
      text(m, a[step + 2], 141, 1370, 142, '#301c1d');
      for (let j = 0; j < 3; j++)
        rect(m, 85 + j * 304, 1675, 251, 44, 22, j <= step ? '#42221f' : '#dec5b6');
    }
    rect(m, 289, 1980, 446, 30, 15, '#382720');
    main.texture.needsUpdate = mobile.texture.needsUpdate = true;
    canvas.setAttribute(
      'aria-label',
      id === 5
        ? 'VSean studio, with a sailboat at sunrise. Drag to turn the desk.'
        : a[0] + ' — ' + a[5][step] + '. Drag to turn the desk.',
    );
  }
  const initial = window.currentStage;
  if (initial) {
    id = initial.id;
    step = initial.step;
    useCatalog = initial.useCatalog;
  }
  paint();
  addEventListener('portfolio-language', () => {
    paint();
    dirty = true;
  });
  if (document.fonts.status !== 'loaded')
    document.fonts.ready.then(() => {
      paint();
      dirty = true;
    });
  addEventListener('stage', (e) => {
    const changed = id !== e.detail.id;
    id = e.detail.id;
    useCatalog = id === 1 && e.detail.useCatalog;
    step = e.detail.step;
    paint();
    dirty = true;
    if (changed || model) elapsed = 0;
    if (changed) angle = 0;
  });
  if (id === 5 && canvas.dataset.initialTurn) {
    angle = T.MathUtils.clamp(Number(canvas.dataset.initialTurn) * 0.005, -0.46, 0.56);
  }
  canvas.onpointerdown = (e) => {
    drag = e.clientX;
    canvas.setPointerCapture(e.pointerId);
  };
  canvas.onpointermove = (e) => {
    if (drag == null && canvas.hasPointerCapture(e.pointerId)) drag = e.clientX;
    if (drag != null && drag !== e.clientX) {
      angle = T.MathUtils.clamp(angle + (e.clientX - drag) * 0.005, -0.46, 0.56);
      drag = e.clientX;
      dirty = true;
    }
  };
  canvas.onlostpointercapture = () => (drag = null);
  let width = 0,
    height = 0;
  const quality = mobileQuality();
  function resize(force = false) {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h || (!force && width === w && height === h)) return;

    // Reserve a stable backing store during Safari toolbar changes and text reflow.
    const nativeRatio = Math.min(
      devicePixelRatio,
      compact ? (software ? 1.5 : 2.25) : 1.65,
      Math.sqrt((compact ? 1100000 : 1600000) / (w * h)),
    );
    const ratio = compact
      ? Math.min(nativeRatio, Math.max(1, nativeRatio * quality.scale))
      : nativeRatio;
    if (
      !width ||
      Math.abs(canvas.width - w * ratio) > 2 ||
      Math.abs(canvas.height - h * ratio) > 64
    ) {
      renderer.setDrawingBufferSize(w, h, ratio);
    }
    width = w;
    height = h;
    const half = Math.max(w < 480 ? 3.85 : 3.16, (4.91 * h) / w);
    camera.top = half;
    camera.bottom = -half;
    camera.right = (half * w) / h;
    camera.left = -camera.right;
    camera.updateProjectionMatrix();
    dirty = true;
  }
  canvas.addEventListener('webglcontextrestored', () => {
    width = 0;
    resize();
    dirty = true;
  });
  new ResizeObserver(() => resize()).observe(canvas);
  resize();
  const modal = document.querySelector('#lab'),
    message = document.querySelector('#message');
  // Use animation time, not frame count. Let dragging and scene changes bypass idle pacing.
  let due = 0;
  function render(ms) {
    requestAnimationFrame(render);
    if (document.hidden || modal.open || message.open || (!dirty && (window.still || ms < due - 1)))
      return;

    if (compact) {
      if (window.still || elapsed < 0.8 || dirty || drag != null) quality.reset();
      else if (quality.sample(ms - last)) resize(true);
    }
    const interval = 1000 / (!compact && (software || elapsed > 1) ? 30 : 60);
    due = dirty || ms - due > interval ? ms + interval : due + interval;
    const dt = window.still ? 0 : Math.min(0.08, (ms - last) / 1000);
    last = ms;
    time += dt;
    elapsed += dt;
    dirty = false;
    const enter = window.still ? 0 : Math.pow(Math.max(0, 1 - elapsed * 1.6), 3);
    if (id === 0) {
      devices.render(renderer, time, angle, enter, width, height);
      host.classList.add('ready');
      return;
    }
    if (model) {
      model.render(renderer, step, time, angle, enter, width, height);
      host.classList.add('ready');
      return;
    }
    root.rotation.y = angle + 0.08 * step + enter * 0.2 + 0.04 * Math.sin(time * 0.68);
    lid.rotation.x = -0.17 + enter * 0.28;
    phone.position.y = 0.18 + 0.055 * Math.sin(time * 1.6) + enter * 0.4;
    phone.rotation.y = -0.08 + enter * 0.48;
    steam.forEach((m, j) => {
      m.position.y = 1.46 + 0.09 * Math.sin(time * 2 + j);
      m.rotation.z = 0.15 * Math.sin(time * 1.6 + j);
    });
    pressKey((Math.floor(time * 6) * 17) % keys.count);
    renderer.render(scene, camera);
    host.classList.add('ready');
  }
  requestAnimationFrame(render);
}
