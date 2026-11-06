// Integração com o iPag para gerar links de pagamento (Pix e cartão de crédito).
// Referência: POST /service/v2/payment_links em https://developers.ipag.com.br/pt-br/payment-link/reference
import { createPaymentOrder, updatePaymentOrder } from "./payment-orders.js";
import { verifyTurnstileToken } from "./worker-turnstile.js";
import { buildPaymentLinkCreatedPayload, forwardPaymentLinkCreated } from "./power-automate.js";
import { getImpostosResponse } from "./worker-impostos.js";
import { getPaymentQuote } from "../public/js/payment-pricing.js";

const IPAG_SANDBOX_BASE = "https://sandbox.ipag.com.br";

function basicAuthToken(apiId, apiKey) {
  return "Basic " + btoa(`${apiId}:${apiKey}`);
}

function jsonResponse(payload, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Headers": "Content-Type, x-api-key",
      "Access-Control-Allow-Methods": "POST, OPTIONS"
    }
  });
}

// O iPag aceita: all | creditcard | boleto | pix
function normalizePaymentMethod(value) {
  const v = String(value ?? "").trim().toLowerCase();
  if (v === "pix") return "pix";
  if (["cartao", "cartão", "credito", "crédito", "creditcard", "credit_card", "card"].includes(v)) return "creditcard";
  return "all";
}

function formatIpagDate(date) {
  const pad = (n) => String(n).padStart(2, "0");
  return (
    `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ` +
    `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`
  );
}

function defaultExpiresAt(days) {
  return formatIpagDate(new Date(Date.now() + days * 86400000));
}

function getBillingAddress(body) {
  const address = {
    street: String(body.enderecoCobranca || "").trim(),
    number: String(body.numeroEnderecoCobranca || "").trim(),
    district: String(body.bairroCobranca || "").trim(),
    complement: String(body.complementoCobranca || "").trim(),
    city: String(body.cidadeCobranca || "").trim(),
    state: String(body.estadoCobranca || "").trim().toUpperCase().replace(/[^A-Z]/g, "").slice(0, 2),
    country: String(body.paisCobranca || "BR").trim().toUpperCase().slice(0, 2),
    zipcode: String(body.cepCobranca || "").replace(/\D/g, "").slice(0, 8)
  };

  const isValid =
    address.street &&
    address.number &&
    address.district &&
    address.city &&
    address.state.length === 2 &&
    address.country.length === 2 &&
    address.zipcode.length === 8;

  return isValid ? address : null;
}

export function getPaymentAmount(body, simulation) {
  return getPaymentQuote(body, simulation)?.totalAmount.toFixed(2) ?? null;
}

export function buildIpagCustomer({
  name,
  businessName,
  taxReceipt,
  email,
  phone,
  personType,
  billingAddress
}) {
  return {
    name,
    ...(personType === "PJ" ? { business_name: businessName } : {}),
    cpf_cnpj: taxReceipt,
    email,
    phone,
    // Payment Links document customer.address, while the hosted checkout
    // exposes the same data as attributes.billing_address.
    address: billingAddress,
    billing_address: billingAddress
  };
}

export async function handlePaymentLinkRequest(request, env, ctx) {
  if (request.method === "OPTIONS") {
    return new Response(null, {
      status: 204,
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Headers": "Content-Type, x-api-key",
        "Access-Control-Allow-Methods": "POST, OPTIONS"
      }
    });
  }

  if (request.method !== "POST") {
    return jsonResponse({ error: "Método não permitido. Use POST." }, 405);
  }

  if (!env.IPAG_API_ID || !env.IPAG_API_KEY) {
    return jsonResponse(
      { error: "Configuração pendente: IPAG_API_ID / IPAG_API_KEY não definidas no Worker." },
      500
    );
  }

  const baseUrl = (env.IPAG_BASE_URL || IPAG_SANDBOX_BASE).replace(/\/+$/, "");

  try {
    const body = await request.json();
    const turnstile = await verifyTurnstileToken(
      request,
      body.turnstileToken,
      env,
      "payment-link"
    );
    if (!turnstile.ok) return jsonResponse({ error: turnstile.error }, turnstile.status);

    const name = String(body.name ?? body.fullName ?? "").trim();
    const businessName = String(body.businessName ?? body.razaoSocial ?? "").trim();
    const taxReceipt = String(body.cpfCnpj ?? body.cpf ?? body.tax_receipt ?? "").trim();
    // shortcut: curso fixo TREIN-0001, substituir pelo curso da turma quando houver esse vínculo.
    const simulationOptions = {
      tipoPessoa: body.tipoPessoa,
      municipio: String(body.cidadeCobranca || body.cidade || "").trim(),
      ...(body.tipoPessoa === "PJ" ? { cnpj: taxReceipt } : { cpf: taxReceipt })
    };
    const simulationResponse = await getImpostosResponse("TREIN-0001", env, simulationOptions);
    if (!simulationResponse.ok) return simulationResponse;
    const amount = getPaymentAmount(body, await simulationResponse.json());
    if (amount === null) return jsonResponse({ error: "Preço indisponível para este cadastro." }, 422);
    if (!Number.isFinite(body.expectedAmount) || body.expectedAmount !== Number(amount)) {
      return jsonResponse({ error: "O valor mudou. Confira o resumo atualizado antes de continuar." }, 409);
    }
    const description =
      body.description || env.IPAG_DEFAULT_DESCRIPTION || "Inscrição - Centro de Treinamentos Full Gauge";
    const paymentMethod = normalizePaymentMethod(body.paymentMethod ?? body.formaPagamento);
    const externalCode = `FG-${crypto.randomUUID()}`;
    const expiresAt = body.expiresAt || defaultExpiresAt(Number(env.IPAG_LINK_EXPIRES_DAYS || 7));

    const parsedAmount = Number(amount);
    const email = String(body.email || "").trim();
    const phone = String(body.phone ?? "").replace(/\D/g, "");
    const billingAddress = getBillingAddress(body);
    if (!name || !taxReceipt || amount === null || !Number.isFinite(parsedAmount) || !email.includes("@") || phone.length < 10 || !billingAddress || (body.tipoPessoa === "PJ" && !businessName)) {
      return jsonResponse(
        { error: "Preencha nome, CPF/CNPJ, e-mail, telefone e endereço de cobrança válidos." },
        400
      );
    }

    const payload = {
      external_code: externalCode,
      amount,
      description,
      additional_info: body.additionalInfo || "",
      expires_at: expiresAt,
      customer: buildIpagCustomer({
        name,
        businessName,
        taxReceipt,
        email,
        phone,
        personType: body.tipoPessoa,
        billingAddress
      }),
      checkout_settings: {
        payment_method: paymentMethod
      }
    };

    if (!env.PAYMENTS_DB) {
      console.error("[IPAG] PAYMENTS_DB binding is missing at runtime");
      return jsonResponse({ error: "Persistência de reservas não está configurada." }, 500);
    }

    try {
      await createPaymentOrder(env, {
        id: crypto.randomUUID(),
        paymentReference: externalCode,
        name,
        email,
        taxReceipt,
        phone,
        relationType: body.relacao,
        personType: body.tipoPessoa,
        classId: body.turmas,
        desiredSlots:
          Number.isInteger(Number(body.vagasDesejadas)) && Number(body.vagasDesejadas) > 0
            ? Number(body.vagasDesejadas)
            : null,
        billingAddress,
        registrationPayload: body.registrationPayload || {}
      });
    } catch (error) {
      console.error(`[IPAG] Failed to reserve payment order error=${error?.message || "database error"}`);
      return jsonResponse({ error: "Não foi possível criar a reserva local." }, 503);
    }

    const upstream = await fetch(`${baseUrl}/service/v2/payment_links`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: basicAuthToken(env.IPAG_API_ID, env.IPAG_API_KEY)
      },
      body: JSON.stringify(payload)
    });

    const raw = await upstream.text();
    let data = {};
    try {
      data = raw ? JSON.parse(raw) : {};
    } catch {
      data = { raw };
    }

    if (!upstream.ok) {
      await updatePaymentOrder(env, externalCode, { status: "link_failed" }).catch((error) => {
        console.error(`[IPAG] Failed to update payment order status error=${error?.message || "database error"}`);
      });
      return jsonResponse(
        {
          error: "Falha ao gerar o link de pagamento no iPag.",
          upstreamStatus: upstream.status
        },
        upstream.status
      );
    }

    const attributes = data?.attributes || {};
    const paymentReference = attributes.external_code || externalCode;
    await updatePaymentOrder(env, externalCode, {
      status: "pending_payment",
      payment_reference: paymentReference,
      ipag_uuid: attributes.uuid || null,
      order_id: attributes.order_id || null
    });

    const paymentLink = data?.links?.payment || "";
    if (paymentLink) {
      const notificationPayload = buildPaymentLinkCreatedPayload({
        paymentReference,
        link: paymentLink,
        uuid: attributes.uuid,
        orderId: attributes.order_id,
        name,
        email,
        amount: attributes.amount ?? amount,
        classId: body.turmas,
        desiredSlots: body.vagasDesejadas
      });
      const notification = forwardPaymentLinkCreated(env, notificationPayload).catch((error) => {
        console.error(`[POWER_AUTOMATE] Failed to send payment_link.created error=${error?.message || "network error"}`);
      });
      if (ctx?.waitUntil) ctx.waitUntil(notification);
      else await notification;
    }

    return jsonResponse({
    success: true,
    link: paymentLink,
    uuid: attributes.uuid || "",
    externalCode: paymentReference,
    paymentReference,
    amount: attributes.amount ?? amount,
      paymentMethod,
      upstreamStatus: upstream.status
    });
  } catch (error) {
    return jsonResponse({ error: `Erro interno ao gerar o link de pagamento: ${error.message}` }, 500);
  }
}
