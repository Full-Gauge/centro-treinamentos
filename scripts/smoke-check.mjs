const baseUrl = String(process.argv[2] || "").replace(/\/$/, "");
if (!baseUrl) {
  console.error("Uso: node scripts/smoke-check.mjs <url-base>");
  process.exit(1);
}

async function check(name, fn) {
  try {
    await fn();
    console.log(`✔ ${name}`);
  } catch (error) {
    console.error(`✘ ${name}: ${error.message}`);
    process.exitCode = 1;
  }
}

await check("GET /api/public-config retorna turnstileSiteKey preenchido", async () => {
  const res = await fetch(`${baseUrl}/api/public-config`);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = await res.json();
  if (!String(data.turnstileSiteKey || "").trim()) {
    throw new Error("turnstileSiteKey vazio");
  }
});

await check("GET /api/turmas retorna HTTP 200", async () => {
  const res = await fetch(`${baseUrl}/api/turmas`);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = await res.json();
  if (!Array.isArray(data.data)) throw new Error("lista de turmas ausente");
});

await check("GET /api/impostos retorna HTTP 200 com cenários", async () => {
  const res = await fetch(
    `${baseUrl}/api/impostos?cursoId=TREIN-0001&tipoPessoa=PF&cpf=92357782471&municipio=Canoas&pais=BR&estrangeiro=false`
  );
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = await res.json();
  if (!Array.isArray(data.cenarios) || data.cenarios.length === 0) {
    throw new Error("cenários de impostos ausentes");
  }
});

await check("POST /api/payment-link sem turnstileToken bloqueia com HTTP 403", async () => {
  const res = await fetch(`${baseUrl}/api/payment-link`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      tipoPessoa: "PF",
      name: "Smoke Check",
      cpfCnpj: "92357782471",
      email: "smoke@example.com",
      phone: "51999999999",
      expectedAmount: 1009.7
    })
  });
  if (res.status !== 403) throw new Error(`esperado HTTP 403, recebido ${res.status}`);
});
