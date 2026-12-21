// Run against a local server or the deployed portfolio. No production telemetry.
import { chromium } from 'playwright';
const base = process.argv.slice(2).find((arg) => !arg.startsWith('--')) || 'http://127.0.0.1:8080/';
const hardware = process.argv.includes('--gpu');
const browser = await chromium.launch({
  ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {}),
  args: hardware
    ? ['--enable-gpu', ...(process.platform === 'win32' ? ['--use-angle=d3d11'] : [])]
    : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
});
try {
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 3,
    isMobile: true,
    hasTouch: true,
    serviceWorkers: 'block',
    reducedMotion: 'no-preference',
  });
  const cdp = await page.context().newCDPSession(page);
  await page.addInitScript(() => {
    const original = WebGL2RenderingContext.prototype.clear;
    window.samples = [];
    WebGL2RenderingContext.prototype.clear = function (...args) {
      if (this.canvas.closest?.('#visual')) window.samples.push(performance.now());
      return original.apply(this, args);
    };
  });
  for (const scene of ['manufacturing', 'checkout-retries']) {
    await page.goto(new URL('/#' + scene, base).href);
    const canvas = page.locator('#visual.ready canvas');
    await canvas.waitFor();
    await page.waitForTimeout(1000);
    const device = await canvas.evaluate((c) => {
      const gl = c.getContext('webgl2'),
        ext = gl.getExtension('WEBGL_debug_renderer_info');
      return {
        renderer: ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : 'unknown',
        pixels: [c.width, c.height],
        antialias: gl.getContextAttributes().antialias,
      };
    });
    console.log(device);
    const area = await canvas.boundingBox();
    const touch = (type, y) =>
      cdp.send('Input.dispatchTouchEvent', {
        type,
        touchPoints: type === 'touchEnd' ? [] : [{ x: area.x + 100, y }],
      });
    for (const action of ['idle', 'swipe']) {
      await page.evaluate(() => (window.samples.length = 0));
      if (action === 'idle') await page.waitForTimeout(4000);
      else
        for (let i = 0; i < 3; i++) {
          for (let j = 0; j < 15; j++) {
            await touch(j ? 'touchMove' : 'touchStart', area.y + 200 - j * 21);
            await page.waitForTimeout(17);
          }
          await touch('touchEnd');
          await page.waitForTimeout(600);
        }
      const result = await page.evaluate(() => {
        const times = window.samples;
        const gaps = times
          .slice(1)
          .map((t, i) => t - times[i])
          .filter((n) => n > 2)
          .sort((a, b) => a - b);
        if (!gaps.length) throw new Error('No WebGL frame samples');
        return {
          fps: Math.round((1000 * gaps.length) / (times.at(-1) - times[0])),
          p95ms: Math.round(gaps[Math.floor(0.95 * gaps.length)]),
          end: location.hash,
        };
      });
      console.log(scene, action, result);
    }
  }
} finally {
  await browser.close();
}
