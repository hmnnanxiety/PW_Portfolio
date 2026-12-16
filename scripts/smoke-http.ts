import assert from "node:assert/strict";

async function main() {
  const base = process.argv[2] ?? "http://127.0.0.1:3000";
  async function page(path: string, status = 200) {
    const response = await fetch(new URL(path, base));
    assert.equal(response.status, status, path);
    return (await response.text()).replace(/<!--[\s\S]*?-->/g, "");
  }
  const home = await page("/");
  assert.match(home, /id="intro-title"/);
  assert.match(home, /id="services"/);
  assert.match(home, /id="selected-title"/);
  assert.match(home, /class="featured-marquee"/);
  assert.match(home, /id="skills"/);
  assert.ok(
    home.indexOf('id="service-engineering"') <
      home.indexOf('id="service-motion-media"'),
  );
  assert.ok(
    home.indexOf('id="selected-work"') >= 0 &&
      home.indexOf('id="selected-work"') < home.indexOf('id="services"'),
  );
  for (const path of ["/about", "/contact", "/work", "/dev"]) {
    assert.equal(
      ((await page(path)).match(/<h1(?:\s|>)/g) ?? []).length,
      1,
      path,
    );
  }
  await page("/missing-page", 404);
  await page("/work/missing-project", 404);
  assert.match(
    await page("/work?category=unknown"),
    /That category is unavailable/,
  );
  assert.match(await page("/work?category=motion-media"), /Motion &amp; Media/);
  assert.match(await page("/dev"), /[Ss]ign in|owner password/i);
  await page("/robots.txt");
  await page("/sitemap.xml");
  console.log("Portfolio HTTP checks passed.");
}
main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
