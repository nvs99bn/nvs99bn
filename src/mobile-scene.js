// The mobile chapter has its own orthographic camera and real layered device geometry.
import * as T from 'three';

function outline(width, height, radius) {
  const s = new T.Shape(),
    x = width / 2,
    y = height / 2,
    r = radius;
  s.moveTo(-x + r, -y);
  s.lineTo(x - r, -y);
  s.absarc(x - r, -y + r, r, -Math.PI / 2, 0);
  s.lineTo(x, y - r);
  s.absarc(x - r, y - r, r, 0, Math.PI / 2);
  s.lineTo(-x + r, y);
  s.absarc(-x + r, y - r, r, Math.PI / 2, Math.PI);
  s.lineTo(-x, -y + r);
  s.absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5);
  return s;
}
function makeScreen(side) {
  const sheet = document.createElement('canvas');
  const scale = matchMedia('(pointer: coarse), (max-width: 820px)').matches ? 0.5 : 1;
  sheet.width = 640 * scale;
  sheet.height = 1320 * scale;
  const ctx = sheet.getContext('2d');
  ctx.scale(scale, scale);
  const map = new T.CanvasTexture(sheet);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = scale === 1 ? 4 : 1;
  const geo = new T.ShapeGeometry(outline(2.56, 5.28, 0.31), 14);
  const uv = geo.attributes.uv;
  for (let j = 0; j < uv.count; j++) uv.setXY(j, uv.getX(j) / 2.56 + 0.5, uv.getY(j) / 5.28 + 0.5);
  const mesh = new T.Mesh(geo, new T.MeshBasicMaterial({ map }));
  function draw(step) {
    const dark = side === 1;
    const paper = dark ? '#192526' : '#fff9ef',
      ink = dark ? '#fbf5e6' : '#362620',
      muted = dark ? '#acc5bb' : '#70534b',
      accent = dark ? '#b4ecbd' : '#ff8146',
      card = dark ? '#283b3b' : '#f1e4d4';
    function rect(x, y, w, h, r, c) {
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, r);
      ctx.fill();
    }
    function label(v, x, y, n, c = ink, b = 600) {
      ctx.fillStyle = c;
      ctx.font = b + ' ' + n + 'px "Be Vietnam Pro", "Segoe UI", sans-serif';
      ctx.fillText(window.localize(v), x, y, 558);
    }
    rect(0, 0, 640, 1320, 0, paper);
    label('9:41', 52, 71, 29);
    for (let i = 0; i < 4; i++) rect(490 + 11 * i, 67 - i * 6, 7, 6 + i * 6, 2, ink);
    rect(548, 47, 49, 24, 6, ink);
    rect(552, 51, 39, 16, 4, paper);
    rect(555, 54, 29, 10, 2, ink);
    if (dark) rect(300, 32, 40, 40, 20, '#090b0d');
    else rect(228, 28, 184, 51, 26, '#110f12');
    const views = [
      [
        ['Shop Lite', "Today's sales", '₫ 1,280,000', 'Orders', 'Receipt #42', 'Share receipt'],
        ['Shop Lite', 'Order #42', '₫ 120,000', 'QR payment', 'Payment received', 'Share receipt'],
      ],
      [
        [
          'Retail Manager',
          'This month',
          '₫ 6,820,000',
          'Profit & loss',
          'Shifts and staff',
          'Open reports',
        ],
        [
          'Retail Manager',
          'Team shifts',
          '08:00 – 16:00',
          'Morning shift',
          'Staff on duty',
          'View roster',
        ],
      ],
      [
        ['Retail POS', 'Checkout', '₫ 120,000', 'Unit · Box', 'Serial F42', 'Take payment'],
        ['Retail POS', 'Receipt #42', 'Paid once', 'Key #42', 'Retry matched', 'View receipt'],
      ],
      [
        ['OneXEOS', 'My shift', '08:00 – 16:00', 'Leave requests', 'Approvals', 'Clock in'],
        ['OneXEOS', 'Team chat', '12 unread', 'Shift report', 'View task', 'Open chat'],
      ],
    ];
    const [app, sub, total, row1, row2, button] = views[step][side];
    label(
      step === 3
        ? dark
          ? 'TEAM CHAT'
          : 'HR · TODAY'
        : step < 2
          ? dark
            ? 'ANDROID'
            : 'iOS'
          : 'FLUTTER',
      46,
      171,
      37,
      muted,
    );
    label(app, 42, 263, 65);
    if (step === 3 && dark) {
      rect(38, 322, 564, 120, 26, card);
      label('Pinned · Shift plan', 65, 396, 41, accent);
      rect(38, 478, 487, 195, 37, card);
      label('12 unread', 68, 551, 46, ink, 700);
      label('View summary ›', 68, 625, 39, accent);
      rect(127, 708, 475, 121, 39, accent);
      label('Shift report.xlsx', 155, 783, 40, '#20372f');
      rect(38, 864, 452, 116, 33, card);
      label('Open task  ↗', 70, 938, 42);
    } else {
      rect(38, 318, 564, 388, 48, accent);
      label(sub, 78, 405, 40, '#312422');
      label(total, 78, 501, 58, '#211b1a', 700);
      if (step === 3) {
        rect(78, 579, 470, 17, 8, '#af3b1c');
        for (const x of [78, 313, 548]) rect(x - 10, 569, 33, 37, 16, '#312422');
        label('Start', 78, 658, 32, '#312422');
        label('Break', 286, 658, 32, '#312422');
        label('End', 500, 658, 32, '#312422');
      } else if ((step === 0 && side) || (step === 2 && side)) {
        for (let i = 0; i < 27; i++) rect(85 + i * 17, 552, 5 + (i % 4) * 2, 84, 0, '#1e3129');
      } else {
        [36, 58, 29, 73, 48, 105, 91, 128].forEach((h, i) =>
          rect(80 + i * 62, 660 - h, 42, h, 10, i === 7 ? '#302422' : '#40282080'),
        );
      }
      for (const [i, v] of [row1, row2].entries()) {
        rect(38, 748 + i * 140, 564, 115, 30, card);
        label(v, 78, 820 + i * 140, 40);
        label('›', 536, 824 + i * 140, 48, muted);
      }
    }
    rect(38, 1074, 564, 122, 60, ink);
    ctx.textAlign = 'center';
    label(button, 320, 1152, 39, paper);
    ctx.textAlign = 'left';
    rect(205, 1260, 230, 11, 6, ink);
    const glass = ctx.createLinearGradient(0, 0, 610, 410);
    glass.addColorStop(0, '#ffffff2a');
    glass.addColorStop(0.6, '#ffffff00');
    rect(0, 0, 640, 1320, 0, glass);
    map.needsUpdate = true;
  }
  return { mesh, draw };
}
export function createMobileScene(shadow) {
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-5, 5, 4, -4, 0.1, 50);
  camera.position.set(0, 0, 15);
  const rig = new T.Group();
  scene.add(rig);
  scene.add(new T.HemisphereLight(0xfff4e6, 0xb08b78, 1.8));
  const rim = new T.DirectionalLight(0xffddaa, 3);
  rim.position.set(-4, 6, 1);
  scene.add(rim);
  const fill = new T.DirectionalLight(0xfff7ee, 2);
  fill.position.set(5, 1, 2);
  scene.add(fill);
  const devices = [0, 1].map((side) => {
    const body = new T.Group();
    rig.add(body);
    const steel = new T.MeshStandardMaterial({
      color: side ? 0x7b9e99 : 0xe59760,
      metalness: 0.46,
      roughness: 0.24,
    });
    const glass = new T.MeshStandardMaterial({ color: 0x141316, roughness: 0.19 });
    function layer(w, h, r, depth, z, material) {
      const shape = outline(w, h, r);
      const mesh = new T.Mesh(
        new T.ExtrudeGeometry(shape, {
          depth,
          bevelSegments: 2,
          bevelThickness: 0.03,
          bevelSize: 0.03,
          curveSegments: 8,
        }),
        material,
      );
      mesh.position.z = z;
      body.add(mesh);
    }
    layer(2.73, 5.45, 0.4, 0.24, -0.14, steel);
    layer(2.65, 5.38, 0.35, 0.03, 0.12, glass);
    const screen = makeScreen(side);
    screen.mesh.position.z = 0.19;
    body.add(screen.mesh);
    for (const [x, y, h] of [
      [-1.405, 0.85, 0.55],
      [-1.405, 0.18, 0.55],
      [1.405, 0.4, 0.82],
    ]) {
      const key = new T.Mesh(new T.BoxGeometry(0.065, h, 0.14), steel);
      key.position.set(x, y, -0.03);
      body.add(key);
    }
    const base = new T.Mesh(new T.PlaneGeometry(4.1, 0.57), shadow);
    base.position.set(side ? 1.6 : -1.6, -3.03, -1.2);
    scene.add(base);
    return { body, screen };
  });
  return {
    draw(step) {
      devices.forEach((d) => d.screen.draw(step));
    },
    render(renderer, time, angle, enter) {
      const ratio = renderer.domElement.clientWidth / renderer.domElement.clientHeight;
      const half = Math.max(renderer.domElement.clientWidth < 500 ? 4.19 : 3.89, 3.95 / ratio);
      camera.left = -half * ratio;
      camera.right = half * ratio;
      camera.top = half;
      camera.bottom = -half;
      camera.updateProjectionMatrix();
      rig.rotation.y = angle + 0.065 * Math.sin(time * 0.72);
      devices.forEach(({ body }, i) => {
        const sign = i ? 1 : -1;
        body.position.set(
          sign * (1.61 + enter * 0.7),
          0.22 + sign * 0.13 + 0.07 * Math.sin(time * 1.5 + i * 2),
          sign * 0.14,
        );
        body.rotation.set(
          -0.045,
          -sign * (0.22 + enter * 0.65),
          sign * (0.072 + 0.025 * Math.sin(time)),
        );
      });
      renderer.render(scene, camera);
    },
  };
}
