import puppeteer from "puppeteer";
import { fileURLToPath } from "url";
import path from "path";

const root = path.dirname(fileURLToPath(import.meta.url));
const html = path.join(root, "uji-rekam.html");

const browser = await puppeteer.launch({
  headless: true,
  args: [
    "--no-sandbox",
    "--disable-setuid-sandbox",
    "--use-gl=angle",
    "--enable-webgl",
    "--enable-webgl2",
  ],
});
try {
  const page = await browser.newPage();
  page.on("console", (m) => console.log("PAGE:", m.text()));
  await page.goto(`file://${html.replace(/\\/g, "/")}`, { waitUntil: "networkidle0", timeout: 120000 });
  await page.waitForFunction(
    () => {
      const t = document.getElementById("log")?.textContent || "";
      return t.includes("SELESAI") || t.includes("GAGAL");
    },
    { timeout: 90000 }
  );
  const log = await page.$eval("#log", (el) => el.textContent);
  console.log(log);
  if (log.includes("GAGAL") && !log.includes("pipeline OK")) process.exit(1);
  if (!log.includes("Dimensi klip:") || log.match(/Dimensi klip: 0x0/)) process.exit(1);
  console.log("\nUJIAN LULUS");
} finally {
  await browser.close();
}