import { requirePowerAutomateHeaders } from "./power-automate.js";

const RESPONSE_FIELDS = [
  "nome",
  "razaoSocial",
  "email",
  "telefone",
  "cep",
  "endereco",
  "numero",
  "complemento",
  "bairro",
  "cidade",
  "estado",
  "pais"
];

function jsonResponse(body, status = 200, extraHeaders = {}) {
  return Response.json(body, {
    status,
    headers: {
      "Cache-Control": "no-store",
      ...extraHeaders
    }
  });
}

function normalizeStringField(value) {
  if (value === undefined || value === null) return "";
  return String(value).trim();
}

export async function handleCpfCnpjValidationRequest(request, env) {
  if (request.method !== "POST") {
    return jsonResponse({ error: "Método não permitido. Use POST." }, 405, { Allow: "POST" });
  }

  const targetUrl = String(env.URL_VALIDATE_CPF_CNPJ || "").trim();
  if (!targetUrl) {
    return jsonResponse(
      { error: "Configuração pendente: URL_VALIDATE_CPF_CNPJ não definida no painel da Cloudflare." },
      500
    );
  }

  const auth = requirePowerAutomateHeaders(env);
  if (auth.error) return auth.error;

  let body;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ error: "Payload JSON inválido." }, 400);
  }

  const rawDoc = body?.cpf_cnpj ?? body?.cpfCnpj ?? body?.cpf;
  const cpfCnpj = typeof rawDoc === "string" || typeof rawDoc === "number"
    ? String(rawDoc).trim()
    : "";

  if (!cpfCnpj || cpfCnpj.length > 32) {
    return jsonResponse({ error: "CPF/CNPJ é obrigatório." }, 400);
  }

  try {
    const upstreamResponse = await fetch(targetUrl, {
      method: "POST",
      headers: auth.headers,
      body: JSON.stringify({ cpf_cnpj: String(cpfCnpj) }),
      signal: AbortSignal.timeout(15000),
      redirect: "manual"
    });

    if (!upstreamResponse.ok) {
      return jsonResponse(
        {
          error: "Não foi possível consultar o CPF/CNPJ.",
          code: "cpf_cnpj_upstream_http",
          upstreamStatus: upstreamResponse.status
        },
        502
      );
    }

    let data;
    try {
      data = await upstreamResponse.json();
    } catch {
      return jsonResponse(
        { error: "Resposta inválida ao consultar CPF/CNPJ.", code: "cpf_cnpj_invalid_json" },
        502
      );
    }

    if (!data || typeof data !== "object" || Array.isArray(data)) {
      return jsonResponse(
        { error: "Resposta inválida ao consultar CPF/CNPJ.", code: "cpf_cnpj_invalid_response" },
        502
      );
    }

    const exists = Boolean(data.exists);
    const sucess = data.sucess !== undefined
      ? Boolean(data.sucess)
      : data.success !== undefined
        ? Boolean(data.success)
        : true;

    const normalized = { sucess, exists };
    for (const field of RESPONSE_FIELDS) {
      normalized[field] = exists ? normalizeStringField(data[field]) : "";
    }

    return jsonResponse(normalized, 200);
  } catch (error) {
    return jsonResponse(
      {
        error: "Não foi possível conectar ao serviço de consulta de CPF/CNPJ.",
        code: error?.name === "TimeoutError" ? "cpf_cnpj_timeout" : "cpf_cnpj_fetch_failed"
      },
      502
    );
  }
}
