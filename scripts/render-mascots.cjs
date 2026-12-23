/**
 * Renders every still of the mascots from the live 3D scene, so the images and
 * the animation never drift apart. Run `npm run mascots` after changing
 * anything in src/lib/mascots.
 *
 *   public/images/3d/*.webp   see-through posters shown while Three.js loads
 *   public/images/*.png       square portraits
 *   public/og/*.png           static share cards: one per result, plus home.png
 *   public/*icon*, android-*  favicon and home screen icons (Rudolph's head)
 *
 * Needs Playwright with Chromium, which is not a dependency of this project, and a network
 * connection for the web font on the share cards.
 */
const fs = require('fs');
const path = require('path');
const esbuild = require('esbuild');
const sharp = require('sharp'); // comes with Next.js
const { chromium } = require('playwright');

const ROOT = path.join(__dirname, '..');
const POSE_SECONDS = 0.4;
const PORTRAITS = {
  DASHER: '1_dasher', PRANCER: '2_prancer', BLITZEN: '3_blitzen',
  CUPID: '4_cupid', RUDOLPH: '5_rudolph', VIXEN: '6_vixen',
  COMET: '7_comet', DONNER: '8_donner', DANCER: '9_dancer',
};
const BULBS = ['#FF5A4F', '#FFC83D', '#3FD08F', '#62B0FF', '#FF8A3D', '#FF8CC6', '#A48BFF', '#FF5A4F', '#FFC83D'];

const inRoot = (...parts) => path.join(ROOT, ...parts);

/** The 1200x630 picture social networks show for a shared link, in the look of the site. */
function cardFrame(name, content) {
  const lights = BULBS.map((color, index) => {
    const x = 67 + index * 133.3;
    return `
      <path d="M${x - 67} 12 Q${x} 52 ${x + 67} 12" fill="none" stroke="#4F8073" stroke-width="4"/>
      <circle cx="${x}" cy="58" r="34" fill="${color}" opacity=".2"/>
      <rect x="${x - 6}" y="30" width="12" height="14" rx="3" fill="#4F8073"/>
      <ellipse cx="${x}" cy="58" rx="13" ry="18" fill="${color}"/>`;
  }).join('');
  return `
    <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,400..800">
    <div id="card" class="mascot-${name}" style="position:relative;width:1200px;height:630px;overflow:hidden;background:#0C2B26;color:#F4F7EC;font-family:'Bricolage Grotesque'">
      ${content}
      <svg width="1200" height="110" style="position:absolute;left:0;top:0">${lights}</svg>
    </div>`;
}

function resultCard({ title, traits }, name, art) {
  const [reindeer, role] = title.split(' - ');
  return cardFrame(name, `
      <div class="mascot-glow" style="inset:auto;left:-90px;top:-20px;width:760px;height:760px"></div>
      <img src="${art}" style="position:absolute;left:0;top:62px;width:580px">
      <div style="position:absolute;left:590px;right:48px;top:112px;bottom:40px;display:flex;flex-direction:column;justify-content:center">
        <div style="font-size:92px;font-weight:800;line-height:1;letter-spacing:-.035em">I'm ${reindeer}</div>
        <div style="margin-top:14px;font-size:42px;font-weight:600;line-height:1.1;color:#FFC83D">${role}</div>
        <div style="display:flex;flex-wrap:wrap;gap:12px;margin-top:30px">
          ${traits.map(trait => `<span style="padding:10px 20px;border-radius:24px;background:#17423A;font-size:26px;font-weight:600">${trait}</span>`).join('')}
        </div>
        <div style="margin-top:36px;font-size:30px;font-weight:600;color:#D5E4DB">Which of Santa's AI Reindeer are you?</div>
      </div>`);
}

function homeCard({ title, description }, art) {
  return cardFrame('home', `
      <div class="mascot-glow" style="--tint:#FFC83D;inset:auto;left:-70px;top:-50px;width:820px;height:820px"></div>
      <img src="${art}" style="position:absolute;left:4px;top:112px;width:690px">
      <div style="position:absolute;left:706px;right:44px;top:112px;bottom:40px;display:flex;flex-direction:column;justify-content:center">
        <div style="font-size:76px;font-weight:800;line-height:1;text-wrap:balance;letter-spacing:-.035em">${title}</div>
        <div style="margin-top:26px;font-size:32px;font-weight:600;line-height:1.25;color:#FFC83D">${description}</div>
      </div>`);
}

/** Packs PNGs into one .ico file, which is a small directory followed by the images. */
function packIco(images) {
  const header = Buffer.alloc(6 + 16 * images.length);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(images.length, 4);
  let offset = header.length;
  images.forEach(({ size, png }, index) => {
    const entry = 6 + 16 * index;
    header.writeUInt8(size, entry);
    header.writeUInt8(size, entry + 1);
    header.writeUInt16LE(1, entry + 4);
    header.writeUInt16LE(32, entry + 6);
    header.writeUInt32LE(png.length, entry + 8);
    header.writeUInt32LE(offset, entry + 12);
    offset += png.length;
  });
  return Buffer.concat([header, ...images.map(({ png }) => png)]);
}

async function main() {
  const bundle = await esbuild.build({
    entryPoints: [inRoot('src/lib/mascots/stage.ts')],
    bundle: true, minify: true, write: false, format: 'iife', globalName: 'Mascots',
  });
  const content = await esbuild.build({
    entryPoints: [inRoot('src/lib/quiz-content.ts')],
    bundle: true, write: false, format: 'cjs',
  });
  const contentModule = { exports: {} };
  new Function('module', 'exports', content.outputFiles[0].text)(contentModule, contentModule.exports);
  const { RESULTS, INTRO_TEXT } = contentModule.exports;
  const css = fs.readFileSync(inRoot('src/styles/mascot.css'), 'utf8');
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await browser.newPage({ viewport: { width: 1200, height: 1024 } });
  page.on('pageerror', error => { throw error; });
  await page.setContent(`<style>${css} body { margin: 0; background: none }</style><main></main>`);
  await page.addScriptTag({ content: bundle.outputFiles[0].text });
  fs.mkdirSync(inRoot('public/images/3d'), { recursive: true });

  const still = (subject, width, height, type, withProps = true) =>
    page.evaluate(async ([subject, width, height, type, seconds, withProps]) => {
      const canvas = document.createElement('canvas');
      canvas.style.cssText = `width:${width}px;height:${height}px`;
      document.querySelector('main').replaceChildren(canvas);
      const stage = new window.Mascots.MascotStage({ canvas, subject, withProps });
      stage.render(seconds);
      const url = canvas.toDataURL(type, 0.9);
      stage.dispose();
      return url;
    }, [subject, width, height, type, POSE_SECONDS, withProps]);

  const savePoster = async (subject, width, height, name) => {
    const url = await still(subject, width, height, 'image/webp');
    fs.writeFileSync(inRoot('public/images/3d', `${name}.webp`), Buffer.from(url.split(',')[1], 'base64'));
  };

  const saveCard = async (html, name) => {
    await page.evaluate(async html => {
      document.querySelector('main').innerHTML = html;
      const sheet = document.querySelector('main link');
      await new Promise((resolve, reject) => { sheet.onload = resolve; sheet.onerror = reject; });
      await Promise.all([400, 600, 800].map(weight => document.fonts.load(`${weight} 40px "Bricolage Grotesque"`)));
      await document.querySelector('main img').decode();
    }, html);
    // WhatsApp can drop pictures over 600 KB, and Chromium barely compresses its screenshots.
    await sharp(await page.locator('#card').screenshot())
      .png({ compressionLevel: 9, adaptiveFiltering: true })
      .toFile(inRoot('public/og', `${name}.png`));
  };

  await savePoster('SANTA_AND_CREW', 1080, 756, 'santa-and-crew');
  await saveCard(homeCard(INTRO_TEXT, await still('SANTA_AND_CREW', 1080, 756, 'image/png')), 'home');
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

    await saveCard(resultCard(RESULTS[subject], name, art), name);
  }

  // Rounded for browser tabs. Phones cut their own shape, so those icons fill the square.
  const head = await still('RUDOLPH', 1000, 1000, 'image/png', false);
  const icon = async (size, radius) => {
    await page.evaluate(async ([head, size, radius]) => {
      document.querySelector('main').innerHTML = `
        <div id="icon" style="position:relative;width:${size}px;height:${size}px;border-radius:${radius * 100}%;overflow:hidden;background:#FFC83D">
          <img src="${head}" style="position:absolute;left:-32%;top:-30%;width:164%">
        </div>`;
      await document.querySelector('main img').decode();
    }, [head, size, radius]);
    return page.locator('#icon').screenshot({ omitBackground: true });
  };
  const tabIcons = [];
  for (const size of [16, 32, 48]) tabIcons.push({ size, png: await icon(size, 0.22) });
  fs.writeFileSync(inRoot('public/favicon.ico'), packIco(tabIcons));
  fs.writeFileSync(inRoot('public/favicon-16x16.png'), tabIcons[0].png);
  fs.writeFileSync(inRoot('public/favicon-32x32.png'), tabIcons[1].png);
  fs.writeFileSync(inRoot('public/apple-touch-icon.png'), await icon(180, 0));
  fs.writeFileSync(inRoot('public/android-chrome-192x192.png'), await icon(192, 0));
  fs.writeFileSync(inRoot('public/android-chrome-512x512.png'), await icon(512, 0));
  await browser.close();
}

main().catch(error => {
  console.error(error);
  process.exit(1);
});
