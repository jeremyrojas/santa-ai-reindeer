/**
 * Renders every still of the mascots from the live 3D scene, so the images and
 * the animation never drift apart. Run `npm run mascots` after changing
 * anything in src/lib/mascots.
 *
 *   public/images/3d/*.webp   see-through posters shown while Three.js loads
 *   public/images/*.png       square portraits used by the generated share card
 *   public/og/*.png           static share cards
 *
 * Needs Playwright with Chromium, which is not a dependency of this project.
 */
const fs = require('fs');
const path = require('path');
const esbuild = require('esbuild');
const { chromium } = require('playwright');

const ROOT = path.join(__dirname, '..');
const POSE_SECONDS = 0.4;
const PORTRAITS = {
  DASHER: '1_dasher', PRANCER: '2_prancer', BLITZEN: '3_blitzen',
  CUPID: '4_cupid', RUDOLPH: '5_rudolph', VIXEN: '6_vixen',
  COMET: '7_comet', DONNER: '8_donner', DANCER: '9_dancer',
};
// Where the round portrait sits inside the 1200x630 share card.
const CARD_PORTRAIT = { left: 509, top: 114, size: 182 };

const inRoot = (...parts) => path.join(ROOT, ...parts);
const dataUrl = file => `data:image/png;base64,${fs.readFileSync(file).toString('base64')}`;

async function main() {
  const bundle = await esbuild.build({
    entryPoints: [inRoot('src/lib/mascots/stage.ts')],
    bundle: true, minify: true, write: false, format: 'iife', globalName: 'Mascots',
  });
  const css = fs.readFileSync(inRoot('src/styles/mascot.css'), 'utf8');
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await browser.newPage({ viewport: { width: 1200, height: 1024 } });
  page.on('pageerror', error => { throw error; });
  await page.setContent(`<style>${css} body { margin: 0; background: none }</style><main></main>`);
  await page.addScriptTag({ content: bundle.outputFiles[0].text });
  fs.mkdirSync(inRoot('public/images/3d'), { recursive: true });

  const still = (subject, width, height, type) =>
    page.evaluate(async ([subject, width, height, type, seconds]) => {
      const canvas = document.createElement('canvas');
      canvas.style.cssText = `width:${width}px;height:${height}px`;
      document.querySelector('main').replaceChildren(canvas);
      const stage = new window.Mascots.MascotStage({ canvas, subject });
      stage.render(seconds);
      const url = canvas.toDataURL(type, 0.9);
      stage.dispose();
      return url;
    }, [subject, width, height, type, POSE_SECONDS]);

  const savePoster = async (subject, width, height, name) => {
    const url = await still(subject, width, height, 'image/webp');
    fs.writeFileSync(inRoot('public/images/3d', `${name}.webp`), Buffer.from(url.split(',')[1], 'base64'));
  };

  await savePoster('SANTA_AND_CREW', 1080, 756, 'santa-and-crew');
  for (const [subject, file] of Object.entries(PORTRAITS)) {
    const name = subject.toLowerCase();
    await savePoster(subject, 660, 660, name);

    const art = await still(subject, 860, 860, 'image/png');
    await page.evaluate(([art, name]) => {
      document.querySelector('main').innerHTML = `
        <div class="mascot-backdrop mascot-${name}" style="position:relative;width:640px;height:640px;overflow:hidden">
          <img src="${art}" style="position:absolute;left:-110px;top:-120px;width:860px">
        </div>`;
      return document.querySelector('img').decode();
    }, [art, name]);
    const portrait = inRoot('public/images', `${file}.png`);
    await page.locator('.mascot-backdrop').screenshot({ path: portrait });

    const card = inRoot('public/og', `${name}.png`);
    const { left, top, size } = CARD_PORTRAIT;
    await page.evaluate(([card, portrait, left, top, size]) => {
      document.querySelector('main').innerHTML = `
        <div id="card" style="position:relative;width:1200px;height:630px">
          <img src="${card}">
          <img src="${portrait}" style="position:absolute;left:${left}px;top:${top}px;width:${size}px;border-radius:50%">
        </div>`;
      return Promise.all([...document.images].map(image => image.decode()));
    }, [dataUrl(card), dataUrl(portrait), left, top, size]);
    await page.locator('#card').screenshot({ path: card });
  }
  await browser.close();
}

main().catch(error => {
  console.error(error);
  process.exit(1);
});
