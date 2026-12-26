import { chromium } from "playwright";
import sharp from "sharp";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
import { projects } from "../src/data.js";
const browser = await chromium.launch({
  channel: process.env.CHANNEL || "chrome",
});
const page = await browser.newPage({ viewport: { width: 1600, height: 1200 } });
const sheet = [];
try {
  for (const { slug } of projects) {
    const screen = (
      left,
      top,
      width,
      height,
      offset = 0,
      kind = "desktop-full",
      extra = "",
    ) =>
      '<div class="tile" style="left:' +
      left +
      "px;top:" +
      top +
      "px;width:" +
      width +
      "px;height:" +
      height +
      "px;" +
      extra +
      '"><img style="margin-top:' +
      -offset * 100 +
      '%" src="' +
      slug +
      "-" +
      kind +
      '.webp"></div>';
    const phone = (x, y, w, angle, offset = 0) =>
      '<div class="device" style="left:' +
      x +
      "px;top:" +
      y +
      "px;width:" +
      w +
      "px;height:" +
      w * 2.12 +
      "px;transform:rotate(" +
      angle +
      'deg)">' +
      screen(0, 0, w, w * 2.12, offset, "phone-full") +
      "</div>";
    let scene = "";
    switch (slug) {
      case "feeka":
        scene = screen(68, 80, 1090, 1260) + screen(1210, -30, 650, 1500, 1.16);
        break;
      case "seven-guys":
        scene =
          screen(190, 235, 1070, 788) +
          screen(1300, 235, 357, 788, 0, "phone-full") +
          screen(-518, 235, 670, 788, 1.24) +
          screen(611, -450, 885, 648, 2.17) +
          screen(-97, -260, 670, 458, 0.76) +
          screen(110, 1060, 800, 663, 4.78) +
          screen(948, 1060, 799, 600, 1.49);
        break;
      case "breadchef":
        scene =
          '<div class="light"></div><div class="stand"></div><div class="laptop">' +
          screen(0, 0, 1184, 705) +
          '<i></i></div><div class="base"></div>';
        break;
      case "jango":
        scene =
          '<div class="print">JANGO</div>' +
          phone(300, 98, 465, -11) +
          phone(847, 76, 470, 10, 4.85);
        break;
      case "smiths-cafe":
        scene = '<div class="sweep"></div>' + screen(112, 144, 1376, 1160);
        break;
      case "bunze":
        scene =
          '<div class="checks"></div>' +
          screen(
            72,
            145,
            1300,
            856,
            0,
            "desktop",
            "transform:rotate(-6deg);border:6px solid #3e180f;border-radius:28px;box-shadow:16px 17px #3e180f",
          ) +
          phone(1115, 273, 365, 8);
        break;
    }
    const html = `<base href="${pathToFileURL(resolve("public")).href}/"><style>
body{margin:0;overflow:hidden}main{position:relative;width:1600px;height:1200px;overflow:hidden}
.tile,.device{position:absolute;overflow:hidden;box-shadow:0 16px 55px #22090027}
.tile img{display:block;width:100%}
.feeka{background:#ebbc9e}
.seven-guys{background:#103f2d}
.seven-guys .tile{border-radius:27px;box-shadow:0 10px 26px #031e18ac}
.breadchef{background:linear-gradient(149deg,#825837 0%,#e6c9a3 54%,#a96f44 81%,#61412b)}
.light{position:absolute;inset:-120px;background:linear-gradient(120deg,transparent 15%,#ffefcb8a 16% 40%,transparent 41% 47%,#fff4cb58 48% 68%,transparent 69%);filter:blur(20px)}
.stand{position:absolute;top:940px;width:1400px;height:50px;left:100px;border-radius:100%;background:#170e09c7;filter:blur(22px)}
.laptop{position:absolute;left:185px;top:190px;width:1184px;height:705px;border:20px solid #100f0f;outline:4px solid #ad9e93;box-shadow:0 -4px 3px 5px #dfd7cc;border-radius:39px 39px 12px 12px;background:#111;overflow:hidden}
.laptop i{position:absolute;left:46%;top:0;width:8%;height:16px;border-radius:0 0 10px 10px;background:#111}
.base{position:absolute;left:82px;width:1430px;top:929px;height:37px;background:linear-gradient(90deg,#8a7a74,#ede6d8 1%,#b1a195 3%,#e3d6c8 14%,#837469 76%,#b7a499 97%,#ded7c9 99%,#7b756d);border-radius:3px 3px 70px 70px;box-shadow:inset 0 -9px 8px #231d17a3}
.base:after{content:'';display:block;background:linear-gradient(90deg,#97867c,#dbd2c7 12%,#948776 93%,#746557);width:232px;height:13px;margin:auto;border-radius:0 0 20px 20px}
.jango{background:radial-gradient(at 30% 30%,#fe3021,#b8000e)}
.print{position:absolute;top:-25px;left:-65px;font:1000 550px/.97 Arial;letter-spacing:-.09em;color:#ffe7c8;transform:rotate(-10deg) scaleX(.89);transform-origin:left top;text-shadow:0 560px 0 #660410,0 1120px 0 #ffe7c8}
.device{background:#191514;border:14px solid #141313;border-radius:68px;outline:4px solid #e1c7af;box-shadow:4px 6px 0 6px #635b55,12px 26px 26px #1b09095e,48px 80px 101px #29050480}
.device .tile{border-radius:54px}
.device:after{content:'';position:absolute;top:9px;left:38%;width:24%;height:2.7%;border-radius:26px;background:#141313}
.smiths-cafe{background:#fff6df}
.sweep{position:absolute;inset:-120px;filter:blur(72px);background:radial-gradient(ellipse at 13% 65%,#1c1617 5%,transparent 40%),linear-gradient(35deg,#ed0909 30%,#fff4dc 56%,#ef0502 75%,#fbede5 90%)}
.smiths-cafe .tile{border-radius:12px;box-shadow:0 25px 80px #31080845}
.bunze{background:#ffac27}
.checks{position:absolute;inset:-230px;transform:rotate(-6deg);background:repeating-conic-gradient(#e84a04 0 25%,#ff7430 0 50%) 0 0/240px 240px}
</style><main class="${slug}">${scene}</main>`;

    await page.goto("about:blank");
    await page.route("https://assets.local/**", (r) =>
      r.fulfill({
        path: resolve("public", new URL(r.request().url()).pathname.slice(1)),
      }),
    );
    await page.setContent(
      html.replace(
        pathToFileURL(resolve("public")).href,
        "https://assets.local",
      ),
    );
    await page.evaluate(() =>
      Promise.all(Array.from(document.images, (i) => i.decode())),
    );
    const shot = await page.screenshot();
    await page.unrouteAll();
    for (const w of [440, 1600])
      await sharp(shot)
        .resize(w)
        .webp({ quality: 91 })
        .toFile("public/" + slug + (w === 440 ? "-sm" : "") + ".webp");
    sheet.push({
      input: await sharp(shot).resize(364).png().toBuffer(),
      left: (sheet.length % 3) * 364,
      top: Math.floor(sheet.length / 3) * 273,
    });
  }
  await sharp({
    create: { width: 1092, height: 546, channels: 3, background: "white" },
  })
    .composite(sheet)
    .jpeg({ quality: 94 })
    .toFile(".audit/covers.jpg");
} finally {
  await browser.close();
}
