import { productModel } from './product-model.js';
import * as T from 'three';

export function workflow(id, { box, disc, group, shadow }) {
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-5, 5, 4, -4, 0.1, 60);
  camera.position.set(0, 6, 17);
  camera.lookAt(0, 0, 0);
  scene.add(new T.HemisphereLight(0xfff8ee, 0xc6adac, 2));
  const light = new T.DirectionalLight(0xffefda, 2.4);
  light.position.set(-5, 8, 6);
  scene.add(light);
  const rim = new T.DirectionalLight(0xffbb85, 2);
  rim.position.set(4, 5, -6);
  scene.add(rim);
  const root = group(scene, 0, 0, 0),
    ink = 0x29242a,
    orange = 0xeb5920,
    mint = 0x5eb49d,
    ivory = 0xffe6c3,
    steel = 0xa6a0a6;
  const floor = new T.Mesh(new T.PlaneGeometry(11, 6), shadow);
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -2.27;
  root.add(floor);
  box(root, ink, 0, -1.79, 0, 7.6, 0.83, 3.55);
  box(root, ivory, 0, -1.33, 0, 7.48, 0.16, 3.42);
  const sheet = document.createElement('canvas');
  sheet.width = 1024;
  sheet.height = 112;
  const ctx = sheet.getContext('2d'),
    map = new T.CanvasTexture(sheet);
  map.colorSpace = T.SRGBColorSpace;
  const sign = new T.Mesh(new T.PlaneGeometry(6.55, 0.72), new T.MeshBasicMaterial({ map }));
  sign.position.set(0, -1.8, 1.79);
  root.add(sign);
  let catalog = false;
  const names = {
    12: ['HUMAN   /   APPROVE SPEC', 'AGENT   /   CODE + TEST', 'HUMAN   /   ACCEPTANCE'],
    1: ['SKU 07   /   3 FIELDS', 'ERP   /   SKIP IMAGE', 'ERP   /   2 SAVED'],
    2: ['QUERY   /   HR SEARCH', 'RRF   /   TWO LISTS', 'MATCH   /   FORM #1'],
    3: ['S3   /   INDEX FILES', 'SQS   /   QUEUED', 'FRIDAY   /   SENT'],
    11: ['AWAY   /   14:00', 'AUTO-REPLY', 'PREVIEW   /   3 ROWS'],
    9: ['P07   /   COMPONENT', 'F42   /   ASSEMBLED', 'F42   →   P07   /   REPAIR'],
    10: ['08:00 – 16:00   /   8 H', '8 H   +   2 H EXTRA', '2 H   /   REVIEW DUE'],
    4: ['SESSION   /   READ ONLY', 'READ   /   ALLOWED', 'EDIT   /   BLOCKED'],
  };
  let animate,
    previous = 0,
    shown = 0;
  const front = (p, c, x, y, z, r, h) => {
    const m = disc(p, c, x, y, z, r, h);
    m.rotation.x = Math.PI / 2;
    return m;
  };
  if ([1, 2, 3, 11, 12].includes(id))
    animate = productModel(id, {
      root,
      box,
      group,
      front,
      ink,
      orange,
      ivory,
      mint,
      steel,
      previousStep: () => previous,
    });
  else if (id === 9) {
    // Exploded motor assembly. The orange rotor slides along the shaft.
    const body = group(root, -1.35, 0.27, 0);
    function axle(p, c, x, r, len) {
      const m = disc(p, c, x, 0, 0, r, len);
      m.rotation.z = Math.PI / 2;
      return m;
    }
    box(body, ink, 0, -1.36, 0, 2.9, 0.29, 1.9);
    axle(body, ink, 0, 1.2, 2.65);
    for (let j = 0; j < 12; j++) {
      const rib = group(body, 0, 0, 0);
      rib.rotation.x = (j * Math.PI) / 6;
      box(rib, 0x447772, 0, 1.19, 0, 2.35, 0.22, 0.18);
    }
    axle(body, steel, 1.34, 1.27, 0.15);
    axle(body, ink, 1.43, 1.04, 0.08);
    box(body, ink, -0.34, 1.43, 0, 1.2, 0.56, 1.04);
    box(body, orange, -0.34, 1.73, 0, 1.25, 0.12, 1.12);
    const rotor = group(root, 0, 0.27, 0);
    axle(rotor, steel, 0, 0.21, 2.6);
    axle(rotor, orange, 0, 0.78, 1.42);
    for (let j = 0; j < 10; j++) {
      const tooth = group(rotor, 0, 0, 0);
      tooth.rotation.x = (j * Math.PI) / 5;
      box(tooth, orange, 0, 0.8, 0, 1.32, 0.26, 0.29);
    }
    axle(rotor, ink, 0.73, 0.54, 0.11);
    axle(rotor, ivory, 0.81, 0.37, 0.09);
    const cap = group(root, 0, 0.27, 0);
    axle(cap, 0x447772, 0, 1.19, 0.35);
    axle(cap, steel, 0.21, 0.67, 0.19);
    axle(cap, ink, 0.32, 0.32, 0.29);
    for (let i = 0; i < 6; i++) {
      const bolt = group(cap, 0, 0, 0);
      bolt.rotation.x = (i * Math.PI) / 3;
      const b = axle(bolt, ivory, 0.2, 0.094, 0.1);
      b.position.y = 0.94;
    }
    animate = (s, t, e) => {
      const gap = s === 0 ? 1 : s === 1 ? e : 1 - e;
      rotor.position.y = 0.27 + (s === 2 ? (1 - e) * (0.68 + 0.08 * Math.sin(t * 3)) : 0);
      rotor.position.x = -0.5 + 1.95 * gap;
      cap.position.x = 0.37 + 2.82 * gap;
      rotor.rotation.x = t * 1.25;
      body.position.x = -1.35 + 0.65 * (1 - gap);
      rotor.position.x += 0.65 * (1 - gap);
      cap.position.x += 0.65 * (1 - gap);
    };
  } else if (id === 10) {
    const clock = group(root, -1.43, 0.56, 0);
    front(clock, ink, 0, 0, 0, 1.8, 0.68);
    front(clock, orange, 0, 0, 0.35, 1.69, 0.13);
    front(clock, ivory, 0, 0, 0.43, 1.56, 0.08);
    for (let i = 0; i < 12; i++) {
      const tick = group(clock, 0, 0, 0);
      tick.rotation.z = (i * Math.PI) / 6;
      box(tick, ink, 0, 1.32, 0.49, 0.08, 0.24, 0.05);
    }
    const hour = group(clock, 0, 0, 0.56);
    box(hour, ink, 0, 0.39, 0, 0.15, 0.96, 0.09);
    const minute = group(clock, 0, 0, 0.68);
    box(minute, orange, 0, 0.51, 0, 0.1, 1.28, 0.09);
    front(clock, ink, 0, 0, 0.78, 0.15, 0.13);
    const bars = Array.from({ length: 10 }, (_, i) =>
      box(root, i < 8 ? mint : orange, 1.93, -1.08 + i * 0.32, 0, 2.15, 0.26, 1.47),
    );
    animate = (s, t, e) => {
      const extra = s === 0 ? 0 : s === 1 ? 1 - e : 1;
      hour.rotation.z = (-(4 + extra * 2) * Math.PI) / 6;
      minute.rotation.z = -extra * 4 * Math.PI;
      bars.slice(8).forEach((b, i) => {
        b.visible = s > 0;
        b.position.y =
          -1.08 + (8 + i) * 0.32 + (s === 2 ? 0.36 * (1 - e) + 0.05 * Math.sin(t * 3) : e * 0.82);
        b.position.x = 1.93 + (s === 2 ? 0.35 * (1 - e) : 0);
      });
    };
  } else {
    const lock = group(root, -1.55, 0, 0);
    box(lock, orange, 0, -0.12, 0, 2.86, 2.19, 1.28);
    const arch = new T.Mesh(
      new T.TorusGeometry(0.91, 0.21, 16, 48, Math.PI),
      new T.MeshStandardMaterial({ color: steel, metalness: 0.38 }),
    );
    arch.position.y = 1.45;
    lock.add(arch);
    for (const x of [-0.91, 0.91]) disc(lock, steel, x, 1.18, 0, 0.21, 0.59);
    front(lock, ink, 0, 0.06, 0.65, 0.29, 0.09);
    box(lock, ink, 0, -0.31, 0.66, 0.21, 0.56, 0.09);
    const folder = group(root, 1.66, -0.1, 0);
    box(folder, ink, 0, 0, -0.46, 2.72, 2.24, 0.24);
    box(folder, ink, -0.7, 1.17, -0.46, 1.32, 0.46, 0.24);
    const record = group(folder, 0, 0.62, 0);
    box(record, ivory, 0, 0, 0, 2.31, 2.53, 0.16);
    for (let i = 0; i < 4; i++)
      box(record, i ? steel : ink, -0.2, 0.9 - i * 0.38, 0.1, i ? 1.5 : 1.08, 0.13, 0.05);
    box(folder, 0x30756d, 0, -0.32, 0.43, 2.72, 1.59, 0.26);
    const badge = group(folder, 0.65, 0.25, 0.68);
    front(badge, ink, 0, 0, 0, 0.58, 0.19);
    const mark = group(badge, 0, 0, 0.11);
    const a = box(mark, ivory, 0, 0, 0, 0.73, 0.13, 0.06),
      b = box(mark, ivory, 0, 0, 0, 0.13, 0.73, 0.06);
    animate = (s, t, e) => {
      record.position.y = 0.6 + (s === 1 ? 0.78 * (1 - e) : s === 2 ? 0.78 * e : 0);
      badge.visible = s > 0;
      badge.scale.setScalar(1 - 0.5 * e);
      mark.rotation.z = Math.PI / 4;
      a.position.y = s === 1 ? -0.14 : 0;
      b.scale.y = s === 1 ? 0.54 : 1;
      b.position.x = s === 1 ? -0.31 : 0;
      lock.position.x = -1.55 + (s === 2 ? 0.22 * e * Math.sin(16 * e) : 0);
    };
  }
  return {
    draw(s, useCatalog) {
      previous = shown;
      shown = s;
      catalog = id === 1 && useCatalog;
      const title = catalog
        ? [names[1][0], 'CATALOG   /   MAP ALL', 'CATALOG   /   3 SAVED'][s]
        : names[id][s];
      ctx.fillStyle = '#29242a';
      ctx.fillRect(0, 0, 1024, 112);
      ctx.fillStyle = s === 2 ? '#ff9563' : '#fff0d8';
      ctx.font = '700 68px "Be Vietnam Pro", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(window.localize(title), 512, 81, 980);
      map.needsUpdate = true;
      return title;
    },
    render(renderer, s, t, angle, e) {
      const { clientWidth: w, clientHeight: h } = renderer.domElement;
      const half = Math.max(3.62, (4.85 * h) / w);
      camera.top = half;
      camera.bottom = -half;
      camera.right = (half * w) / h;
      camera.left = -camera.right;
      camera.updateProjectionMatrix();
      root.position.y = 0.52;
      root.rotation.y = (id === 9 ? -0.43 : -0.15) + angle + 0.042 * Math.sin(t * 0.8);
      animate(s, t, e, catalog);
      renderer.render(scene, camera);
    },
  };
}
