import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";

function readWranglerConfig(filename) {
  const raw = readFileSync(path.resolve(process.cwd(), filename), "utf8");
  return JSON.parse(raw);
}

test("configurações do Wrangler preservam TURNSTILE_SITE_KEY e bindings obrigatórios", () => {
  for (const filename of ["wrangler.jsonc", "wrangler.dev.jsonc", "wrangler.prod.jsonc"]) {
    const config = readWranglerConfig(filename);
    assert.equal(config.assets?.binding, "ASSETS", `${filename}: binding ASSETS obrigatório`);
    assert.ok(
      config.kv_namespaces?.some((item) => item.binding === "URL_SHORTENER_KV" && item.id),
      `${filename}: binding URL_SHORTENER_KV obrigatório`
    );

    const hasTurnstileSiteKey = Boolean(String(config.vars?.TURNSTILE_SITE_KEY || "").trim());
    assert.ok(
      hasTurnstileSiteKey || config.keep_vars === true,
      `${filename}: defina vars.TURNSTILE_SITE_KEY ou keep_vars=true para não apagar a chave no deploy`
    );

    if (filename !== "wrangler.jsonc") {
      assert.ok(
        config.d1_databases?.some((item) => item.binding === "PAYMENTS_DB" && item.database_id),
        `${filename}: binding PAYMENTS_DB obrigatório`
      );
    }
  }
});
