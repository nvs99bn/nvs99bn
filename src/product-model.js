import * as T from 'three';

// Each scene shares the same stage, lights, camera and materials as the ERP models.
export function productModel(
  id,
  { root, box, group, front, ink, ivory, orange, mint, steel, previousStep },
) {
  const teal = 0x20685f;
  function caption(p, value, x, y, z, w, h, color = '#392724') {
    const sheet = document.createElement('canvas');
    sheet.width = 512;
    sheet.height = Math.max(48, Math.round((512 * h) / w));
    const c = sheet.getContext('2d');
    c.font = 'bold ' + Math.floor(sheet.height * 0.86) + 'px "Segoe UI", sans-serif';
    c.textAlign = 'center';
    c.fillStyle = color;
    const map = new T.CanvasTexture(sheet);
    function paintCaption() {
      c.clearRect(0, 0, sheet.width, sheet.height);
      c.fillText(window.localize(value), 256, sheet.height * 0.79, 498);
      map.needsUpdate = true;
    }
    paintCaption();
    window.addEventListener('portfolio-language', paintCaption);
    map.colorSpace = T.SRGBColorSpace;
    const label = new T.Mesh(
      new T.PlaneGeometry(w, h),
      new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false }),
    );
    label.position.set(x, y, z);
    p.add(label);
    return label;
  }
  const mix = (s, e, keys) => T.MathUtils.lerp(keys[s], keys[previousStep()], e);
  if (id === 12) {
    // A checkout ticket travels between specification, implementation and review.
    const stations = [-2.4, 0, 2.4];
    const lamps = stations.map((x, i) => {
      box(root, ink, x, 0.37, -0.52, 2.19, 3.23, 0.32);
      box(root, teal, x, 0.38, -0.33, 2.02, 3.02, 0.08);
      caption(root, ['SPEC', 'AI / PR', 'REVIEW'][i], x, 1.51, -0.26, 1.74, 0.42, '#fff1d9');
      const light = box(root, orange, x, 1.98, -0.49, 1.88, 0.14, 0.36);
      for (let j = 0; j < 3; j++) box(root, ink, x, 0.83 - j * 0.62, -0.23, 1.7, 0.45, 0.1);
      return light;
    });
    const card = group(root, 0, 0, 0.55);
    box(card, ivory, 0, 0, 0, 1.91, 2.29, 0.18);
    box(card, orange, 0, 0.94, 0.11, 1.65, 0.12, 0.06);
    caption(card, 'PAY / 07', 0, 0.59, 0.11, 1.6, 0.4);
    const rows = ['Scope', 'Tests', 'Review'].map((text, i) => {
      const y = 0.07 - i * 0.43;
      caption(card, text, 0.18, y, 0.11, 1.13, 0.34);
      front(card, steel, -0.62, y, 0.11, 0.14, 0.06);
      return front(card, teal, -0.62, y, 0.16, 0.14, 0.05);
    });
    const scanner = box(card, mint, 0, 0, 0.26, 2, 0.07, 0.09);
    return (s, t, e) => {
      card.position.x = mix(s, e, stations);
      card.position.y = 0.02 + 0.32 * Math.sin(e * Math.PI) + 0.035 * Math.sin(t * 2);
      card.rotation.z = 0.09 * Math.sin(e * Math.PI);
      scanner.visible = s === 1;
      scanner.position.y = -0.18 + 0.69 * Math.cos(t * 3);
      lamps.forEach((l, i) => {
        l.visible = i === s;
        rows[i].visible = i < s;
      });
    };
  }
  if (id === 1) {
    // A source storefront, conveyor and destination rack. Unsupported fields stay on the belt.
    const shop = group(root, -2.55, 0, 0);
    box(shop, ivory, 0, 0.08, 0, 1.92, 2.62, 1.66);
    box(shop, ink, 0, -0.05, 0.86, 1.62, 1.94, 0.15);
    box(shop, teal, 0, 0.15, 0.96, 1.38, 1.2, 0.07);
    caption(shop, 'SKU 07', 0, 0.19, 1.02, 1.25, 0.4, '#fff1df');
    for (let i = -3; i <= 3; i++) {
      const c = i % 2 ? ivory : orange;
      box(shop, c, i * 0.302, 1.35, 0.43, 0.31, 0.2, 1.53).rotation.x = 0.24;
      front(shop, c, i * 0.302, 1.13, 1.15, 0.154, 0.19);
    }
    const dest = group(root, 2.55, 0, 0);
    box(dest, ink, 0, 0.2, 0, 1.89, 2.9, 1.56);
    for (const [j, value] of ['ERP', 'CATALOG'].entries()) {
      const label = caption(dest, value, 0, 1.26, 0.82, 1.47, 0.44, '#fff1df');
      label.name = 'name' + j;
    }
    for (let i = 0; i < 3; i++) box(dest, teal, 0, 0.61 - i * 0.62, 0.81, 1.63, 0.49, 0.11);
    box(root, ink, 0, -0.96, 0, 3.21, 0.42, 1.3);
    for (let i = -4; i <= 4; i++) front(root, steel, i * 0.34, -0.91, 0.02, 0.136, 1.34);
    const fields = ['SKU', 'PRICE', 'IMAGE'].map((field, i) => {
      const parcel = group(root, 0, 0, 0);
      box(parcel, i === 2 ? orange : mint, 0, 0, 0, 1.37, 0.48, 0.7);
      caption(parcel, field, 0, 0, 0.365, 1.12, 0.38);
      return parcel;
    });
    return (s, t, e, catalog) => {
      dest.getObjectByName('name0').visible = !catalog;
      dest.getObjectByName('name1').visible = catalog;
      fields.forEach((p, i) => {
        const held = i === 2 && !catalog;
        p.position.set(
          mix(s, e, [-0.76, 0.02, held ? 0 : 2.55]),
          0.61 - i * 0.62 + 0.04 * Math.sin(t * 2 + i) * (s === 2 ? 0 : 1),
          mix(s, e, [0.27, 0.48, held ? 0.48 : 1.21]),
        );
        p.rotation.z = held && s > 0 ? -0.14 * (1 - e) : 0;
      });
    };
  }
  if (id === 2) {
    // Two ranked lists feed a combined result for the unaccented query.
    const lists = [-1, 1].map((side, j) => {
      const stack = group(root, side * 1.96, 0, 0);
      for (let i = 0; i < 3; i++) {
        box(stack, i === 2 ? ivory : teal, 0, 0.48 - i * 0.32, i * 0.23, 2.65, 2.72, 0.17);
        box(stack, mint, 0, 1.61 - i * 0.32, 0.1 + i * 0.23, 1.95, 0.1, 0.05);
      }
      caption(stack, j ? 'VECTOR' : 'KEYWORD', 0, 0.62, 0.58, 2.26, 0.47).name = 'method';
      for (let i = 0; i < 3; i++)
        box(
          stack,
          i === (j ? 0 : 1) ? orange : steel,
          -i * 0.13,
          -0.02 - i * 0.32,
          0.57,
          1.97 - i * 0.26,
          0.16,
          0.045,
        );
      caption(stack, j ? '#1' : '#2', 0, -0.97, 0.61, 1.4, 0.46, '#843014').name = 'rank';
      return stack;
    });
    const result = group(root, 0, 0, 1);
    box(result, ink, 0, 0, 0, 5.55, 1.5, 0.19);
    const input = caption(result, 'apply for overtime', 0, 0.01, 0.115, 4.48, 0.87, '#ffe8cd');
    const match = caption(result, 'Overtime request', 0, 0.01, 0.115, 4.94, 0.77, '#90eed4');
    const glass = group(root, 0, 0, 1.32);
    const ring = new T.Mesh(
      new T.TorusGeometry(0.63, 0.12, 12, 48),
      new T.MeshStandardMaterial({ color: orange }),
    );
    glass.add(ring);
    box(glass, ink, 0.76, -0.76, 0, 0.28, 1.02, 0.22).rotation.z = 0.785;
    return (s, t, e) => {
      lists.forEach((p, j) => {
        p.getObjectByName('method').visible = s === 1;
        p.getObjectByName('rank').visible = s === 1;
        p.position.x = (j ? 1 : -1) * mix(s, e, [1.65, 1.96, 0.52]);
        p.position.z = j * 0.16;
        p.rotation.z = (j ? -0.1 : 0.1) * mix(s, e, [1, 0, 1.9]);
      });
      result.visible = s !== 1;
      input.visible = s === 0;
      match.visible = s === 2;
      result.position.y = s === 2 ? 0.18 + 0.45 * e : -0.11;
      glass.position.set(
        mix(s, e, [-2.72, 0, 2.76]) + 0.13 * Math.sin(t * 2),
        s === 1 ? 0.34 : 1.38,
        1.42,
      );
    };
  }
  if (id === 3) {
    // Three separate cloud examples, not one fictitious end-to-end pipeline.
    const storage = group(root, 0, 0, 0),
      queue = group(root, 0, 0, 0),
      timer = group(root, 0, 0, 0);
    function drum(parent, x, name, color) {
      const g = group(parent, x, 0, 0);
      for (let i = 0; i < 3; i++) {
        const tier = new T.Mesh(
          new T.CylinderGeometry(1.16, 1.16, 0.81, 48),
          i === 1 ? darkMat : color,
        );
        tier.position.y = -0.82 + i * 0.88;
        g.add(tier);
      }
      caption(g, name, 0, 0.07, 1.18, 1.98, 0.54, '#fff4df');
    }
    const darkMat = new T.MeshStandardMaterial({ color: ink });
    const greenMat = new T.MeshStandardMaterial({ color: teal });
    const orangeMat = new T.MeshStandardMaterial({ color: orange });
    drum(storage, -2.26, 'S3', orangeMat);
    drum(storage, 2.26, 'DynamoDB', greenMat);
    const page = group(storage, 0, 0, 0);
    box(page, ink, 0, 0, 0, 1.42, 1.83, 0.14);
    box(page, ivory, 0, 0, 0.08, 1.28, 1.69, 0.08);
    for (let i = 0; i < 4; i++)
      box(page, i === 0 ? orange : steel, 0, 0.5 - i * 0.32, 0.14, 0.92, 0.13, 0.04);
    box(queue, teal, -1.42, -0.49, 0, 3.84, 1.47, 1.58);
    caption(queue, 'SQS', -1.42, -0.48, 0.83, 1.92, 0.7, '#fffaf0');
    const messages = Array.from({ length: 3 }, (_, i) => {
      const m = group(queue, -2.54 + i * 1.11, 0.86, 0);
      box(m, ivory, 0, 0, 0, 0.98, 1.25, 0.62);
      for (let j = 0; j < 3; j++)
        box(m, j ? steel : orange, 0, 0.31 - j * 0.29, 0.33, 0.68, 0.12, 0.04);
      return m;
    });
    box(queue, ink, 2.18, 0.18, 0, 2.27, 2.84, 1.52);
    box(queue, orange, 2.18, 0.44, 0.8, 1.92, 1.83, 0.1);
    caption(queue, 'λ', 2.18, 0.48, 0.87, 1.1, 1.44);
    caption(queue, 'Lambda', 2.18, -0.84, 0.8, 1.84, 0.42, '#fff5e7');
    const calendar = group(timer, -1.47, 0.28, 0);
    box(calendar, ink, 0, 0, 0, 3.42, 3.05, 0.54);
    box(calendar, ivory, 0, -0.23, 0.3, 3.21, 2.36, 0.12);
    box(calendar, orange, 0, 1.1, 0.31, 3.22, 0.64, 0.14);
    for (const x of [-0.94, 0.94]) box(calendar, steel, x, 1.48, 0.4, 0.2, 0.76, 0.26);
    caption(calendar, 'FRIDAY', 0, 1.09, 0.395, 2.48, 0.54);
    caption(calendar, '07', 0, -0.16, 0.39, 2.31, 1.7);
    const invoice = group(timer, 1.84, 0.1, 0.04);
    box(invoice, teal, 0, 0, 0, 2.56, 2.7, 0.44);
    box(invoice, ivory, 0, 0.07, 0.26, 2.28, 2.24, 0.11);
    caption(invoice, 'INVOICE', 0, 0.81, 0.34, 1.88, 0.4);
    for (let i = 0; i < 3; i++)
      box(invoice, steel, -i * 0.12, 0.28 - i * 0.31, 0.34, 1.74 - i * 0.24, 0.1, 0.04);
    const badge = group(timer, 0, 0, 1.02);
    front(badge, ink, 0, 0, 0, 0.81, 0.24);
    front(badge, mint, 0, 0, 0.15, 0.67, 0.08);
    const hand = group(badge, 0, 0, 0.24);
    box(hand, ink, 0, 0.21, 0, 0.09, 0.5, 0.06);
    box(badge, ink, 0.18, 0, 0.24, 0.43, 0.1, 0.06);
    const envelope = group(timer, 0, 0, 1.32);
    box(envelope, orange, 0, 0, 0, 2.53, 1.49, 0.3);
    for (const x of [-1, 1])
      box(envelope, ivory, x * 0.54, 0.25, 0.18, 1.39, 0.1, 0.07).rotation.z = x * 0.58;
    return (s, t, e) => {
      [storage, queue, timer].forEach((g, i) => {
        g.visible = s === i;
        g.position.y = 0.46 * e;
        g.rotation.y = -0.24 * e;
      });
      page.position.set(0.35 * Math.sin(t * 1.8), 0.55 + 0.09 * Math.sin(2 * t), 0.41);
      page.rotation.z = -0.12 * Math.cos(t * 1.8);
      messages.forEach((m, i) => {
        m.position.y = 0.91 + 0.17 * Math.sin(t * 3 - i * 1.6);
      });
      badge.position.set(-0.41, -0.48, 1.02);
      hand.rotation.z = -t * 1.6;
      envelope.position.set(2.03 - e * 1.68, -0.09 + Math.sin(t * 2) * 0.08 + e * 0.83, 1.32);
      envelope.rotation.z = -0.13 + e * 0.5;
    };
  }
  const chat = group(root, -1.36, 0.1, 0);
  box(chat, ink, 0, 0, 0, 3.77, 2.71, 0.57);
  box(chat, teal, 0, 0, 0.31, 3.54, 2.46, 0.13);
  front(chat, orange, -1.08, 0.58, 0.46, 0.39, 0.12);
  caption(chat, 'AWAY', 0.34, 0.59, 0.43, 1.89, 0.46, '#ffefdd');
  caption(chat, '14:00', 0, -0.37, 0.43, 2.85, 0.91, '#ffefdd');
  const bubble = group(root, 0, 0, 0.98);
  box(bubble, ivory, 0, 0, 0, 3.24, 1.18, 0.36);
  box(bubble, ivory, -1.08, -0.48, 0, 0.54, 0.54, 0.31).rotation.z = 0.78;
  caption(bubble, 'Back at 14:00', 0, 0, 0.2, 2.88, 0.54);
  const report = group(root, 2.05, 0, 0);
  box(report, ivory, 0, 0, 0, 2.66, 2.93, 0.41);
  caption(report, 'shift.csv', 0, 1.07, 0.23, 2.18, 0.51);
  const bars = [0, 1, 2].map((i) => {
    const row = group(report, 0, 0.38 - i * 0.61, 0.24);
    box(row, mint, -0.72, 0, 0, 0.52, 0.38, 0.1);
    box(row, teal, 0.39, 0, 0, 1.37, 0.38, 0.1);
    return row;
  });
  return (s, t, e) => {
    report.position.y = mix(s, e, [0.11, 0.02, 0.47]);
    report.position.z = mix(s, e, [0, 0, 0.92]);
    bubble.visible = s !== 0;
    bubble.position.set(
      mix(s, e, [-0.48, 0.2, -1.3]),
      mix(s, e, [-0.45, 1.41, 1.38]) + 0.05 * Math.sin(t * 2),
      1.39,
    );
    bars.forEach((row) => {
      row.scale.x = s === 2 ? 1 - e * 0.8 : 0.37;
      row.position.x = s === 2 ? 0 : -0.58;
      row.children[1].visible = s === 2;
    });
  };
}
