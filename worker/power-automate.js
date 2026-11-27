export function requirePowerAutomateHeaders(env) {
  if (!env.API_KEY) {
    return {
      error: new Response(
        JSON.stringify({
          error: "Configuracao pendente: API_KEY nao definida no Worker."
        }),
        {
          status: 500,
          headers: { "Content-Type": "application/json" }
        }
      )
    };
  }

  return {
    headers: {
      "Content-Type": "application/json",
      "x-api-key": env.API_KEY
    }
  };
}

export function buildPaymentLinkCreatedPayload({
  paymentReference,
  link,
  uuid,
  orderId,
  name,
  email,
  amount,
  classId,
  desiredSlots,
  personType,
  paymentMethod,
  billingAddress = {},
  registrationPayload = {}
}) {
  const normalizedRegistration =
    registrationPayload && typeof registrationPayload === "object" && !Array.isArray(registrationPayload)
      ? registrationPayload
      : {};
  const normalizedAddress =
    billingAddress && typeof billingAddress === "object" && !Array.isArray(billingAddress)
      ? billingAddress
      : {};

  return {
    ...normalizedRegistration,
    event: "payment_link.created",
    event_id: `payment_link.created:${paymentReference}`,
    paymentReference,
    payment_reference: paymentReference,
    tipoPessoa: normalizedRegistration.tipoPessoa || personType || "",
    ipag_uuid: uuid || null,
    order_id: orderId || null,
    name,
    email,
    payment_link: link,
    amount: Number(amount),
    status: "PENDING_PAYMENT",
    payment_method: paymentMethod || normalizedRegistration.formaPagamento || "",
    class_id: classId || normalizedRegistration.turmas || null,
    desired_slots: Number(desiredSlots) || Number(normalizedRegistration.vagasDesejadas) || 1,
    created_at: new Date().toISOString(),
    enderecoCobranca: normalizedRegistration.enderecoCobranca || normalizedAddress.street || "",
    numeroEnderecoCobranca: normalizedRegistration.numeroEnderecoCobranca || normalizedAddress.number || "",
    bairroCobranca: normalizedRegistration.bairroCobranca || normalizedAddress.district || "",
    complementoCobranca: normalizedRegistration.complementoCobranca || normalizedAddress.complement || "",
    cidadeCobranca: normalizedRegistration.cidadeCobranca || normalizedAddress.city || "",
    estadoCobranca: normalizedRegistration.estadoCobranca || normalizedAddress.state || "",
    paisCobranca: normalizedRegistration.paisCobranca || normalizedAddress.country || "",
    cepCobranca: normalizedRegistration.cepCobranca || normalizedAddress.zipcode || ""
  };
}

export async function forwardPaymentLinkCreated(env, payload) {
  const targetUrl = String(env.POWER_AUTOMATE_PAYMENT_LINK_CREATED_URL || "").trim();
  if (!targetUrl) return { sent: false, reason: "not_configured" };

  const eventKey = `payment-link-created:${payload.payment_reference}`;
  if (env.URL_SHORTENER_KV && await env.URL_SHORTENER_KV.get(eventKey)) {
    return { sent: false, duplicate: true };
  }

  const powerAutomateHeaders = requirePowerAutomateHeaders(env);
  if (powerAutomateHeaders.error || !env.POWER_AUTOMATE_WEBHOOK_TOKEN) {
    return { sent: false, reason: "headers_not_configured" };
  }

  const headers = new Headers(powerAutomateHeaders.headers);
  headers.set("Content-Type", "application/json");
  headers.set("X-CT-Webhook-Token", env.POWER_AUTOMATE_WEBHOOK_TOKEN);

  const response = await fetch(targetUrl, {
    method: "POST",
    headers,
    body: JSON.stringify(payload)
  });

  if (!response.ok) throw new Error(`Power Automate status=${response.status}`);

  if (env.URL_SHORTENER_KV) {
    await env.URL_SHORTENER_KV.put(eventKey, "sent", { expirationTtl: 60 * 60 * 24 * 7 });
  }

  return { sent: true };
}
