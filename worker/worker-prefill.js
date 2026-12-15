const PREFILL_ALLOWED_FIELDS = [
  "tipoPessoa",
  "relacao",
  "estrangeiro",
  "razaoSocial",
  "fullName",
  "cpf",
  "telefone",
  "telefoneDdi",
  "email",
  "segmento",
  "atuacao",
  "empresa",
  "cidade",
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
  "vagasDesejadas",
  "formaPagamento",
  "termImage",
  "termCosts",
  "termsLinkVisited"
];

const PREFILL_BOOLEAN_FIELDS = new Set([
  "estrangeiro",
  "termImage",
  "termCosts",
  "termsLinkVisited"
]);

function parseBoolean(value) {
  if (typeof value === "boolean") return value;
  const normalized = String(value ?? "").trim().toLowerCase();
  if (["true", "1", "sim", "yes"].includes(normalized)) return true;
  if (["false", "0", "nao", "não", "no", ""].includes(normalized)) return false;
  return Boolean(value);
}

function resolvePrefillStep(rawStep) {
  if (typeof rawStep === "string") {
    const normalized = rawStep.trim().toLowerCase();
    if (["pagamento", "payment"].includes(normalized)) return 5;
    if (["termos", "termo", "terms"].includes(normalized)) return 4;
    if (["turmas", "turma", "class", "classes"].includes(normalized)) return 3;
  }
  const parsed = Number(rawStep ?? 4);
  return Number.isInteger(parsed) ? Math.max(1, Math.min(5, parsed)) : 4;
}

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

function sanitizePrefillData(source, step = 4) {
  const sanitized = {};
  for (const field of PREFILL_ALLOWED_FIELDS) {
    const value = source[field];
    if (value === undefined || value === null) continue;
    if (PREFILL_BOOLEAN_FIELDS.has(field)) {
      sanitized[field] = parseBoolean(value);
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

  if (!sanitized.fullName && source.nome !== undefined && source.nome !== null) {
    const nome = String(source.nome).trim();
    if (nome) sanitized.fullName = nome;
  }

  if (!sanitized.turmas && source.turma !== undefined && source.turma !== null) {
    const turma = String(source.turma).trim();
    if (turma) sanitized.turmas = turma;
  }

  if (sanitized.relacao === "PF" || sanitized.relacao === "PJ") {
    if (!sanitized.tipoPessoa) sanitized.tipoPessoa = sanitized.relacao;
    sanitized.relacao = "GERAL";
  } else if (!sanitized.relacao && sanitized.tipoPessoa) {
    if (sanitized.tipoPessoa === "Enviado corporativo") sanitized.relacao = "TOKEN";
    else if (sanitized.tipoPessoa === "PARCEIRO") sanitized.relacao = "PARCEIRO";
    else sanitized.relacao = "GERAL";
  }

  if (step >= 4 && sanitized.tipoPessoa === "PJ" && !sanitized.vagasDesejadas) {
    sanitized.vagasDesejadas = "1";
  }

  if (step >= 5) {
    if (sanitized.termsLinkVisited === undefined) sanitized.termsLinkVisited = true;
    if (sanitized.termImage === undefined) sanitized.termImage = true;
    if (sanitized.termCosts === undefined) sanitized.termCosts = true;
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

  const step = resolvePrefillStep(body?.step);
  const data = sanitizePrefillData(source, step);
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
