import test from "node:test";
import assert from "node:assert/strict";
import { handlePaymentLinkRequest } from "../../worker/worker-ipag.js";
import { taxSimulation } from "../fixtures/impostos.js";

test("iPag consulta preço no servidor e recusa valor divergente antes de criar reserva ou link", async (t) => {
  t.mock.timers.enable({ apis: ["Date"], now: new Date("2026-10-30T12:00:00Z") });
  let ipagCalls = 0;
  let writes = 0;
  let unavailable = false;
  t.mock.method(globalThis, "fetch", async (url, options) => {
    if (String(url).includes("siteverify")) return Response.json({ success: true, action: "payment-link", hostname: "app.test" });
    if (String(url).startsWith("https://flow.test/")) {
      assert.deepEqual(JSON.parse(options.body), {
        cursoId: "TREIN-0001",
        dataCalculo: "2026-10-30",
        tipoPessoa: "PF",
        cpf: "test",
        municipio: "Canoas",
        pais: "BR",
        estrangeiro: false
      });
      if (unavailable) return new Response(null, { status: 503 });
      return Response.json(taxSimulation("TREIN-0001", "2026-10-30"));
    }
    assert.equal(String(url), "https://sandbox.ipag.com.br/service/v2/payment_links");
    ipagCalls++;
    assert.equal(JSON.parse(options.body).amount, "1200.00");
    return Response.json({ attributes: { amount: "1200.00" }, links: { payment: "https://pay.test/link" } });
  });
  const env = {
    IPAG_API_ID: "test", IPAG_API_KEY: "test", TURNSTILE_SECRET_KEY: "test",
    url_impostos: "https://flow.test/taxes", POWER_AUTOMATE_WEBHOOK_TOKEN: "test",
    PAYMENTS_DB: { prepare: () => ({ bind: () => ({ run: async () => { writes++; return {}; } }) }) }
  };
  const body = {
    tipoPessoa: "PF", name: "Teste", cpfCnpj: "test", email: "test@example.com", phone: "51999999999",
    enderecoCobranca: "Rua Teste", numeroEnderecoCobranca: "1", bairroCobranca: "Centro",
    cidadeCobranca: "Canoas", estadoCobranca: "RS", paisCobranca: "BR", cepCobranca: "92010000",
    turnstileToken: "test", amount: "0.01"
  };
  const request = (expectedAmount) => new Request("https://app.test/api/payment-link", {
    method: "POST", body: JSON.stringify({ ...body, expectedAmount })
  });
  for (const expectedAmount of [1, 1000, undefined, "1200"]) {
    assert.equal((await handlePaymentLinkRequest(request(expectedAmount), env)).status, 409);
  }
  assert.equal(ipagCalls, 0);
  assert.equal(writes, 0);
  unavailable = true;
  assert.equal((await handlePaymentLinkRequest(request(1200), env)).status, 502);
  assert.equal(ipagCalls, 0);
  assert.equal(writes, 0);
  unavailable = false;
  const response = await handlePaymentLinkRequest(request(1200), env);
  assert.equal(response.status, 200);
  assert.equal((await response.json()).amount, "1200.00");
  assert.equal(ipagCalls, 1);
  assert.equal(writes, 2);
});

test("iPag usa cenarioAplicavel/cenarioSelecionado do Power Automate para PJ de Canoas sem retenção e para COMEX", async (t) => {
  t.mock.timers.enable({ apis: ["Date"], now: new Date("2026-10-30T12:00:00Z") });
  const base = taxSimulation("TREIN-0001", "2026-10-30");
  let scenarioMode = "PJ_SEM_RETENCAO";

  t.mock.method(globalThis, "fetch", async (url, options) => {
    if (String(url).includes("siteverify")) return Response.json({ success: true, action: "payment-link", hostname: "app.test" });
    if (String(url).startsWith("https://flow.test/")) {
      if (scenarioMode === "COMEX") {
        return Response.json({
          ...base,
          cenarioAplicavel: "COMEX",
          retencaoCanoasAplicavel: false,
          cenarioSelecionado: {
            tipo: "COMEX",
            descricao: "COMEX",
            valorCurso: 1000,
            retencoes: 0,
            liquidoAPagar: 1000,
            impostos: []
          }
        });
      }
      return Response.json({
        ...base,
        cenarioAplicavel: "PJ",
        retencaoCanoasAplicavel: false,
        cenarioSelecionado: {
          tipo: "PJ",
          descricao: "Pessoa Jurídica",
          valorCurso: 1000,
          retencoes: 52.17,
          liquidoAPagar: 947.83,
          impostos: base.cenarios[1].impostos
        },
        cenarios: [
          base.cenarios[0],
          { ...base.cenarios[1], valorCurso: 1000, retencoes: 52.17, liquidoAPagar: 947.83 },
          { ...base.cenarios[2], valorCurso: 1000, retencoes: 82.72, liquidoAPagar: 917.28 }
        ]
      });
    }
    const payload = JSON.parse(options.body);
    return Response.json({ attributes: { amount: payload.amount }, links: { payment: "https://pay.test/link" } });
  });

  const env = {
    IPAG_API_ID: "test", IPAG_API_KEY: "test", TURNSTILE_SECRET_KEY: "test",
    url_impostos: "https://flow.test/taxes", POWER_AUTOMATE_WEBHOOK_TOKEN: "test",
    PAYMENTS_DB: { prepare: () => ({ bind: () => ({ run: async () => ({}) }) }) }
  };

  const canoasBody = {
    tipoPessoa: "PJ", name: "Resp", businessName: "Empresa Canoas", cpfCnpj: "04252011000110",
    email: "test@example.com", phone: "51999999999", vagasDesejadas: "1",
    enderecoCobranca: "Rua Teste", numeroEnderecoCobranca: "1", bairroCobranca: "Centro",
    cidadeCobranca: "Canoas", estadoCobranca: "RS", paisCobranca: "BR", cepCobranca: "92010000",
    turnstileToken: "test"
  };

  // Rejeita o valor antigo de PJ_CANOAS (917.28) e aceita PJ (947.83)
  const rejected = await handlePaymentLinkRequest(new Request("https://app.test/api/payment-link", {
    method: "POST", body: JSON.stringify({ ...canoasBody, expectedAmount: 917.28 })
  }), env);
  assert.equal(rejected.status, 409);

  const accepted = await handlePaymentLinkRequest(new Request("https://app.test/api/payment-link", {
    method: "POST", body: JSON.stringify({ ...canoasBody, expectedAmount: 947.83 })
  }), env);
  assert.equal(accepted.status, 200);
  assert.equal((await accepted.json()).amount, "947.83");

  // COMEX (PJ)
  scenarioMode = "COMEX";
  const comexBody = {
    tipoPessoa: "PJ", name: "Resp", businessName: "Foreign Corp", cpfCnpj: "US123456",
    email: "comex@example.com", phone: "+13055550100", vagasDesejadas: "2",
    cidadeCobranca: "Miami", paisCobranca: "US", estrangeiro: true,
    turnstileToken: "test"
  };
  const comexAccepted = await handlePaymentLinkRequest(new Request("https://app.test/api/payment-link", {
    method: "POST", body: JSON.stringify({ ...comexBody, expectedAmount: 2000 })
  }), env);
  assert.equal(comexAccepted.status, 200);
  assert.equal((await comexAccepted.json()).amount, "2000.00");

  // COMEX (PF estrangeiro)
  const comexPfBody = {
    tipoPessoa: "PF", name: "John Foreigner", cpfCnpj: "US987654",
    email: "john.foreigner@example.com", phone: "+13055550199",
    cidadeCobranca: "Miami", paisCobranca: "US", estrangeiro: true,
    turnstileToken: "test"
  };
  const comexPfAccepted = await handlePaymentLinkRequest(new Request("https://app.test/api/payment-link", {
    method: "POST", body: JSON.stringify({ ...comexPfBody, expectedAmount: 1000 })
  }), env);
  assert.equal(comexPfAccepted.status, 200);
  assert.equal((await comexPfAccepted.json()).amount, "1000.00");
});
