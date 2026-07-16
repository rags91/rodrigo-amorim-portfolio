import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

test("production build contains the portfolio shell", async () => {
  const html = await readFile(
    new URL("../dist/index.html", import.meta.url),
    "utf8",
  );

  assert.match(html, /Rodrigo Amorim/);
  assert.match(html, /src="\.\/assets\/index-/);
  assert.match(html, /href="\.\/assets\/index-/);
});
