import test from "node:test";
import assert from "node:assert/strict";
import { inline, render, slugify } from "./lib/markdown.mjs";

test("code-formatted operation links keep their label and target", () => {
  assert.equal(inline("[`GET /api/v1/health`](#get-apiv1health)"), '<a href="#get-apiv1health"><code>GET /api/v1/health</code></a>');
  const { html } = render("| Operation |\n|---|\n| [`POST /things/{id}`](#post-thingsid) |\n\n### `POST /things/{id}`");
  assert.match(html, /<a href="#post-thingsid"><code>POST \/things\/\{id\}<\/code><\/a>/);
  assert.doesNotMatch(html, /undefined|\u0000/);
});

test("nested inline content keeps its own escaping and formatting", () => {
  assert.equal(inline('`outside` [**Read** `a<b` and ![chart](chart.svg)](/guide/)'), '<code>outside</code> <a href="/guide/"><strong>Read</strong> <code>a&lt;b</code> and <img src="chart.svg" alt="chart" loading="lazy"></a>');
});

test("heading IDs preserve literal underscores inside code spans", () => {
  const { html, headings } = render("### `POST /machines/{system_id}/test`");
  assert.match(html, /id="post-machinessystem_idtest"/);
  assert.equal(headings[0].text, "POST /machines/{system_id}/test");
});

test("angle brackets in a code span keep their letters in the anchor, as on GitHub", () => {
  assert.equal(slugify("`APELORA_BMC_SECRET_<NAME>`"), "apelora_bmc_secret_name");
  assert.equal(slugify("`APELORA_SECTOR_<CREDENTIALS>_CLIENT_CERT`"), "apelora_sector_credentials_client_cert");
  const { html } = render("### `APELORA_BMC_SECRET_<NAME>`");
  assert.match(html, /id="apelora_bmc_secret_name"/);
});
