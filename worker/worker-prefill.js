const PREFILL_ALLOWED_FIELDS = [
  "tipoPessoa",
  "relacao",
  "estrangeiro",
  "razaoSocial",
  "fullName",
  "cpf",
  "telefone",
  "email",
  "segmento",
  "atuacao",
  "empresa",
  "token",
  "paisCobranca",
  "cepCobranca",
  "cidadeCobranca",
  "bairroCobranca",
  "enderecoCobranca",
  "numeroEnderecoCobranca",
  "complementoCobranca",
  "estadoCobranca",
  "turmas",
  "vagasDesejadas"
];

function jsonResponse(payload, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": "no-store"
    }
  });
}

function isAuthorized(request, env) {
  const apiKey = String(env.API_KEY || "").trim();
  const adminToken = String(env.ADMIN_ACCESS_TOKEN || "").trim();
  const receivedApiKey = String(request.headers.get("x-api-key") || "").trim();
  const receivedAuth = String(request.headers.get("Authorization") || "").trim();

  if (apiKey && receivedApiKey === apiKey) return true;
  if (adminToken && receivedAuth === `Bearer ${adminToken}`) return true;
  return false;
}

function sanitizePrefillData(source) {
  const sanitized = {};
  for (const field of PREFILL_ALLOWED_FIELDS) {
    const value = source[field];
    if (value === undefined || value === null) continue;
    if (field === "estrangeiro") {
      sanitized.estrangeiro = Boolean(value);
    } else {
      sanitized[field] = String(value).trim();
    }
  }

  if (!sanitized.cpf) {
    const docFallback = source.cnpj ?? source.nif ?? source.cpfCnpj ?? "";
    if (String(docFallback).trim()) {
      sanitized.cpf = String(docFallback).trim();
    }
  }

  if (!sanitized.relacao && sanitized.tipoPessoa) {
    if (sanitized.tipoPessoa === "Enviado corporativo") sanitized.relacao = "TOKEN";
    else if (sanitized.tipoPessoa === "PARCEIRO") sanitized.relacao = "PARCEIRO";
    else sanitized.relacao = "GERAL";
  }

  return sanitized;
}

export async function handlePrefillLinkCreateRequest(request, env) {
  if (request.method !== "POST") {
    return jsonResponse({ error: "Método não permitido. Use POST." }, 405);
  }

  if (!isAuthorized(request, env)) {
    return jsonResponse({ error: "Não autorizado." }, 401);
  }

  if (!env.URL_SHORTENER_KV) {
    return jsonResponse({ error: "URL_SHORTENER_KV não configurado." }, 500);
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ error: "Payload JSON inválido." }, 400);
  }

  const source = body?.data && typeof body.data === "object" ? body.data : body;
  if (!source || typeof source !== "object") {
    return jsonResponse({ error: "Dados de pré-preenchimento inválidos." }, 400);
  }

  const data = sanitizePrefillData(source);
  const rawStep = Number(body?.step ?? 4);
  const step = Number.isInteger(rawStep) ? Math.max(1, Math.min(5, rawStep)) : 4;
  const lang = ["pt", "en", "es"].includes(String(body?.lang || "").toLowerCase())
    ? String(body.lang).toLowerCase()
    : null;
  const rawDays = Number(body?.expiresInDays ?? 7);
  const expiresInDays = Number.isFinite(rawDays) ? Math.max(1, Math.min(30, Math.floor(rawDays))) : 7;
  const expirationTtl = expiresInDays * 86400;

  const code = crypto.randomUUID().replace(/-/g, "").slice(0, 12);
  const expiresAt = new Date(Date.now() + expirationTtl * 1000).toISOString();

  await env.URL_SHORTENER_KV.put(
    `prefill:${code}`,
    JSON.stringify({ data, step, lang, expiresAt }),
    { expirationTtl }
  );

  const origin = new URL(request.url).origin;
  return jsonResponse({
    success: true,
    code,
    url: `${origin}/?prefill=${code}`,
    step,
    expiresAt
  });
}

export async function handlePrefillReadRequest(request, env) {
  if (request.method !== "GET") {
    return jsonResponse({ error: "Método não permitido. Use GET." }, 405);
  }

  if (!env.URL_SHORTENER_KV) {
    return jsonResponse({ error: "URL_SHORTENER_KV não configurado." }, 500);
  }

  const url = new URL(request.url);
  const code = String(url.searchParams.get("code") || "").trim();
  if (!/^[a-zA-Z0-9_-]{6,64}$/.test(code)) {
    return jsonResponse({ error: "Código de pré-preenchimento inválido." }, 400);
  }

  const stored = await env.URL_SHORTENER_KV.get(`prefill:${code}`);
  if (!stored) {
    return jsonResponse({ error: "Link não encontrado ou expirado." }, 404);
  }

  try {
    const parsed = JSON.parse(stored);
    return jsonResponse({
      success: true,
      data: parsed.data || {},
      step: parsed.step || 4,
      lang: parsed.lang || null,
      expiresAt: parsed.expiresAt || null
    });
  } catch {
    return jsonResponse({ error: "Dados de pré-preenchimento inválidos." }, 500);
  }
}
