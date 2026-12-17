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
  const isForeigner = Boolean(
    ["PF", "PJ"].includes(body.tipoPessoa)
    && (body.estrangeiro || body.registrationPayload?.estrangeiro || (body.paisCobranca && body.paisCobranca !== "BR"))
  );
  const state = String(body.estadoCobranca || "").trim().toUpperCase().replace(/[^A-Z]/g, "").slice(0, 2);
  const district = String(body.bairroCobranca || "").trim();
  const address = {
    street: String(body.enderecoCobranca || "").trim(),
    number: String(body.numeroEnderecoCobranca || "").trim(),
    district: district || (isForeigner ? "Exterior" : ""),
    complement: String(body.complementoCobranca || "").trim(),
    city: String(body.cidadeCobranca || "").trim(),
    state: state || (isForeigner ? "EX" : ""),
    country: String(body.paisCobranca || (isForeigner ? "EX" : "BR")).trim().toUpperCase().slice(0, 2),
    zipcode: isForeigner
      ? String(body.cepCobranca || "").trim().slice(0, 16)
      : String(body.cepCobranca || "").replace(/\D/g, "").slice(0, 8)
  };

  if (isForeigner) {
    const isValid = Boolean(address.city && address.country.length === 2);
    return isValid ? address : null;
  }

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
  billingAddress,
  isForeigner = false
}) {
  const isForeign = Boolean(isForeigner);
  const ipagAddress = billingAddress ? { ...billingAddress } : undefined;
  if (isForeign && ipagAddress && !/^\d{5}-?\d{3}$/.test(String(ipagAddress.zipcode || ""))) {
    delete ipagAddress.zipcode;
  }
  const normalizedPhone = String(phone || "").trim();
  const includePhone = !isForeign || /^\d{10,11}$/.test(normalizedPhone);
  return {
    name,
    ...(personType === "PJ" ? { business_name: businessName } : {}),
    ...(isForeign ? { tax_id: taxReceipt } : { cpf_cnpj: taxReceipt }),
    email,
    ...(includePhone ? { phone: normalizedPhone } : {}),
    // Payment Links document customer.address, while the hosted checkout
    // exposes the same data as attributes.billing_address.
    address: ipagAddress,
    billing_address: ipagAddress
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
    const simulatePayment = Boolean(body.simulatePayment);
    if (simulatePayment && env.ENABLE_PAYMENT_SIMULATION !== "true") {
      return jsonResponse({ error: "Simulação de pagamento não está habilitada neste ambiente." }, 403);
    }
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
    const isForeigner = Boolean(
      ["PF", "PJ"].includes(body.tipoPessoa)
      && (body.estrangeiro || body.registrationPayload?.estrangeiro || (body.paisCobranca && body.paisCobranca !== "BR"))
    );
    const simulationOptions = {
      tipoPessoa: body.tipoPessoa,
      municipio: String(body.cidadeCobranca || body.cidade || "").trim(),
      pais: String(body.paisCobranca || (isForeigner ? "" : "BR")).trim().toUpperCase(),
      estrangeiro: isForeigner,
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
    const paymentMethod = isForeigner
      ? "creditcard"
      : normalizePaymentMethod(body.paymentMethod ?? body.formaPagamento);
    const externalCode = `FG-${crypto.randomUUID()}`;
    const expiresAt = body.expiresAt || defaultExpiresAt(Number(env.IPAG_LINK_EXPIRES_DAYS || 7));

    const parsedAmount = Number(amount);
    const email = String(body.email || "").trim();
    const rawPhone = String(body.phone ?? "").trim();
    const phoneDigits = rawPhone.replace(/\D/g, "");
    const phone = isForeigner
      ? (phoneDigits.length >= 7 ? phoneDigits.slice(0, 16) : rawPhone.slice(0, 16))
      : phoneDigits;
    const isPhoneValid = isForeigner ? rawPhone.length >= 3 : (phoneDigits.length >= 10 && phoneDigits.length <= 11);
    const billingAddress = getBillingAddress(body);
    if (!name || !taxReceipt || amount === null || !Number.isFinite(parsedAmount) || !email.includes("@") || !isPhoneValid || !billingAddress || (body.tipoPessoa === "PJ" && !businessName)) {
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
        billingAddress,
        isForeigner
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

    if (simulatePayment) {
      const simulatedUuid = crypto.randomUUID();
      const simulatedOrderId = `SIM-${externalCode.slice(3, 15).toUpperCase()}`;
      const simulatedLink = new URL(`/?simulatedPayment=${encodeURIComponent(externalCode)}`, request.url).toString();
      await updatePaymentOrder(env, externalCode, {
        status: "pending_payment",
        payment_reference: externalCode,
        ipag_uuid: simulatedUuid,
        order_id: simulatedOrderId
      });

      const notificationPayload = buildPaymentLinkCreatedPayload({
        paymentReference: externalCode,
        link: simulatedLink,
        uuid: simulatedUuid,
        orderId: simulatedOrderId,
        name,
        email,
        amount,
        classId: body.turmas,
        desiredSlots: body.vagasDesejadas,
        personType: body.tipoPessoa,
        paymentMethod,
        billingAddress,
        registrationPayload: body.registrationPayload || {}
      });
      const forwardPromise = forwardPaymentLinkCreated(env, notificationPayload).catch((error) => {
        console.error(`[IPAG] Failed to forward simulated payment_link.created error=${error?.message || "network error"}`);
      });
      if (ctx && typeof ctx.waitUntil === "function") {
        ctx.waitUntil(forwardPromise);
      } else {
        await forwardPromise;
      }

      return jsonResponse({
        success: true,
        simulated: true,
        link: simulatedLink,
        paymentReference: externalCode,
        externalCode,
        amount,
        expiresAt
      });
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
      console.error(`[IPAG] Upstream error status=${upstream.status} raw=${raw}`);
      await updatePaymentOrder(env, externalCode, { status: "link_failed" }).catch((error) => {
        console.error(`[IPAG] Failed to update payment order status error=${error?.message || "database error"}`);
      });
      return jsonResponse(
        {
          error: "Falha ao gerar o link de pagamento no iPag.",
          upstreamStatus: upstream.status,
          upstreamDetails: data?.data || data?.errors || data?.message || data?.error || raw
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
        desiredSlots: body.vagasDesejadas,
        personType: body.tipoPessoa,
        paymentMethod,
        billingAddress,
        registrationPayload: body.registrationPayload || {}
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
