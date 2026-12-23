// --gold لون فاتح للخلفيات الغامقة. أي نص ذهبي على خلفية الصفحة لازم يستخدم --gold-ink، وإلا يختفي في النهاري والورقي.
import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import { build } from '../web/build.mjs';
// ساعة ثابتة بعيد عن مواعيد الصلاة، عشان نافذة الأذان ماتظهرش في نص الفحص
const CLOCK = new Date('2026-12-22T07:00:00Z');

const samples = [
  ['<div class="nm-c"><b>x</b></div>', '.nm-c b'],
  ['<p class="wd-word">x</p>', '.wd-word'],
  ['<div class="se-g">x</div>', '.se-g'],
  ['<div class="dhikr-card done"><div class="count-ring">x</div></div>', '.count-ring'],
  ['<section class="st-sec"><h2><span class="ic">x</span></h2></section>', '.st-sec .ic'],
  ['<ul class="wl-l"><li><span>x</span></li></ul>', '.wl-l span'],
  ['<div class="rdy-st now"><span class="rdy-n">x</span></div>', '.rdy-n'],
  ['<span class="rdy-i">x</span>', '.rdy-i']
];
const browser = await chromium.launch({ executablePath: process.env.PW_CHROME });
try {
  const page = await browser.newPage(); await page.clock.setFixedTime(CLOCK);
  await page.setContent(`<style>${build()['styles.css'][1]}</style>` + samples.map(([html]) => html).join(''));
  for (const theme of ['', 'sepia', 'dark', 'ios', 'ios dark']) {
    const ratios = await page.evaluate(([theme, selectors]) => {
      document.documentElement.className = theme;
      const canvas = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
      const pixel = colors => {
        canvas.clearRect(0, 0, 1, 1);
        for (const color of colors) { canvas.fillStyle = color; canvas.fillRect(0, 0, 1, 1); }
        return [...canvas.getImageData(0, 0, 1, 1).data].slice(0, 3);
      };
      const light = rgb => rgb.map(v => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4)
        .reduce((sum, v, i) => sum + v * [.2126, .7152, .0722][i], 0);
      return selectors.map(selector => {
        const element = document.querySelector(selector), layers = [];
        for (let node = element; node; node = node.parentElement) layers.unshift(getComputedStyle(node).backgroundColor);
        const back = light(pixel(['white', ...layers]));
        const text = light(pixel(['white', ...layers, getComputedStyle(element).color]));
        return (Math.max(back, text) + .05) / (Math.min(back, text) + .05);
      });
    }, [theme, samples.map(([, selector]) => selector)]);
    ratios.forEach((ratio, i) => assert.ok(ratio >= 4.5, `${samples[i][1]} in "${theme || 'light'}": ${ratio.toFixed(2)}`));
  }
  console.log('Gold text stays readable in light, sepia, dark and simple themes');
} finally { await browser.close() }
