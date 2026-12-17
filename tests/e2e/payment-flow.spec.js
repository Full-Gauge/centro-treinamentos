import { test, expect } from "@playwright/test";
import { taxSimulation } from "../fixtures/impostos.js";

async function mockApis(page, { status = "confirmed" } = {}) {
  await page.route("**/api/impostos?*", (route) => {
    const cursoId = new URL(route.request().url()).searchParams.get("cursoId");
    expect(cursoId).toBe("TREIN-0001");
    return route.fulfill({ json: taxSimulation(cursoId) });
  });
  await page.route("https://challenges.cloudflare.com/turnstile/v0/api.js", (route) =>
    route.fulfill({
      contentType: "application/javascript",
      body: `window.turnstile={render:function(_,o){o.callback("playwright-turnstile-token");return "test-widget"},reset:function(){}};`
    })
  );

  await page.route("**/api/public-config", (route) =>
    route.fulfill({ json: { turnstileSiteKey: "playwright-site-key" } })
  );
  await page.route("**/api/turmas**", (route) =>
    route.fulfill({ json: { data: [
      { id: "TURMA-001", name: "Turma Playwright", availableSlots: 16 },
      { id: "TURMA-0002", name: "Turma sem vagas", availableSlots: -1 }
    ] } })
  );
  await page.route("**/api/modulos**", (route) =>
    route.fulfill({ json: [{ id: "MOD-001", name: "Módulo Playwright", description: "Teste" }] })
  );
  await page.route("**/api/parceiros**", (route) =>
    route.fulfill({ json: { data: [] } })
  );
  await page.route("**/api/validate-cpf-cnpj", (route) =>
    route.fulfill({
      json: {
        sucess: true,
        exists: false,
        nome: "",
        razaoSocial: "",
        email: "",
        telefone: "",
        cep: "",
        endereco: "",
        numero: "",
        complemento: "",
        bairro: "",
        cidade: "",
        estado: "",
        pais: ""
      }
    })
  );
  await page.route("**/api/payment-status**", (route) =>
    route.fulfill({ json: { success: true, status, confirmed: status === "confirmed" } })
  );
  await page.route("https://viacep.com.br/ws/*/json/", (route) =>
    route.fulfill({
      json: {
        cep: "92010-000",
        logradouro: "Rua ViaCEP",
        bairro: "Centro",
        localidade: "Canoas",
        uf: "RS"
      }
    })
  );
}

async function selectRegistrationType(page, label) {
  await page.getByRole("radio", { name: label }).check();
  await page.getByRole("button", { name: "Avançar" }).click();
}

async function fillCommonRegistration(page, { legalEntity = false, city = "Canoas" } = {}) {
  await expect(page.getByLabel("Cidade *")).toHaveCount(1);
  if (legalEntity) {
    await page.getByLabel("Nome do responsável *").fill("Responsável Playwright");
    await page.getByLabel("Razão Social *").fill("Empresa Playwright Ltda");
  } else {
    await page.getByLabel("Nome Completo *").fill("Pessoa Playwright");
  }

  await page.locator("#cpf").fill(legalEntity ? "04.252.011/0001-10" : "956.863.230-11");
  if (!legalEntity) await expect(page.locator("#empresa")).toHaveCount(0);
  if (legalEntity) {
    await expect(page.getByLabel("Segmento *")).toHaveCount(0);
    await expect(page.getByLabel("Atuação *")).toHaveCount(0);
  } else {
    await page.getByLabel("Segmento *").selectOption({ label: "Refrigeração" });
    await page.getByLabel("Atuação *").selectOption({ label: "Industrial" });
  }
  await page.getByLabel("Cidade *").first().fill(city);
  await page.getByLabel("Telefone / WhatsApp *").fill("(51) 98888-7777");
  await page.getByLabel("E-mail *").fill("playwright@example.com");
  await page.getByLabel("CEP *").fill("92010-000");
  await expect(page.getByLabel("Rua / Logradouro *")).toHaveValue("Rua ViaCEP");
  await page.getByLabel("Rua / Logradouro *").fill("Rua dos Testes");
  await page.getByLabel("Número *").fill("100");
  await page.getByLabel("Bairro *").fill("Centro");
  await page.getByLabel("Complemento").fill("Sala 2");
  await page.getByLabel("Cidade *").last().fill(city);
  await page.getByLabel("Estado *").selectOption("RS");
  await page.getByLabel("País *").selectOption("BR");

  await page.getByRole("button", { name: "Avançar" }).click();
}

async function completeCourseAndTerms(page, { legalEntity = false } = {}) {
  await page.getByLabel("Turmas *").selectOption("TURMA-001");
  await expect(page.locator("#turma-availability-helper")).toHaveText("16 vagas disponíveis");
  if (legalEntity) {
    await expect(page.getByText("Os tokens dos participantes serão liberados após a confirmação do pagamento.")).toBeVisible();
    await expect(page.getByLabel("Vagas desejadas *").locator("option")).toHaveCount(17);
    await page.getByLabel("Vagas desejadas *").selectOption("2");
  }
  await page.getByRole("button", { name: "Avançar" }).click();

  const termsLink = page.getByRole("link", { name: /Leia os Termos de Uso|Baixar Termos de Uso/ });
  await termsLink.click({ noWaitAfter: true }).catch(() => {});
  await page.getByRole("checkbox").all().then(async (checkboxes) => {
    for (const checkbox of checkboxes) await checkbox.check();
  });
  await page.getByRole("button", { name: "Avançar" }).click();
}

test("assets de texto declaram UTF-8 e preservam acentos e símbolos", async ({ request }) => {
  for (const [path, contentType, text] of [
    ["/", "text/html", "UTF-8"],
    ["/css/style.css", "text/css", "\\2713"],
    ["/js/app.js", "application/javascript", "Inscrição"],
    ["/admin.html", "text/html", "UTF-8"],
    ["/confirmation-enrollment.html", "text/html", "UTF-8"],
    ["/cancellation-enrollment.html", "text/html", "UTF-8"],
    ["/attendance-register.html", "text/html", "UTF-8"],
    ["/assets/logo.svg", "image/svg+xml", "<svg"]
  ]) {
    const response = await request.get(path);
    expect(response.ok()).toBe(true);
    expect(response.headers()["content-type"].toLowerCase()).toBe(`${contentType}; charset=utf-8`);
    expect(await response.text()).toContain(text);
  }
});

test.describe("fluxo de pagamento", () => {
  for (const [status, response] of [[503, { error: "Falha" }], [403, { error: "Falha" }], [200, { success: true, link: "" }]]) {
    test(`falha de pagamento HTTP ${status} mantém cadastro e não abre janela`, async ({ page }) => {
      await mockApis(page);
      await page.route("**/api/payment-link", (route) => route.fulfill({ status, json: response }));
      await page.goto("/");
      await selectRegistrationType(page, "Pessoa Física");
      await fillCommonRegistration(page);
      await completeCourseAndTerms(page);
      let popups = 0;
      page.on("popup", () => popups++);
      await page.getByRole("radio", { name: "Cartão de crédito" }).check();
      await page.getByRole("button", { name: "Avançar" }).click();
      await expect(page.locator("#statusMessage")).toHaveClass(/error/);
      await expect(page.locator("#statusMessage")).toContainText(`HTTP ${status}`);
      await expect(page.locator("#statusMessage")).not.toContainText("Pagamento necessário");
      expect(popups).toBe(0);
      await expect(page.locator("#wizardContent")).toBeVisible();
      await expect(page.getByRole("button", { name: "Avançar" })).toBeEnabled();
    });
  }

  test("Via Token exige subtipo e token e limpa dados ao trocar de opção", async ({ page }) => {
    await mockApis(page);
    const requests = [];
    await page.route("**/api/validate-token*", (route) => {
      requests.push(new URL(route.request().url()).pathname);
      return route.fulfill({ json: { data: false } });
    });
    await page.goto("/");
    await expect(page.getByRole("radio")).toHaveCount(3);
    await expect(page.locator("#token")).toHaveCount(0);
    await page.getByRole("radio", { name: "Via Token", exact: true }).check();
    await expect(page.locator("#token")).toHaveCount(0);
    await page.getByRole("button", { name: "Avançar" }).click();
    await expect(page.locator("#fullName")).toHaveCount(0);
    for (const [label, endpoint] of [["Indicação parceiro", "/api/validate-token"], ["Enviado corporativo", "/api/validate-token-pj"]]) {
      await page.getByRole("radio", { name: label, exact: true }).check();
      await expect(page.locator("#token")).toHaveValue("");
      await page.getByRole("button", { name: "Avançar" }).click();
      expect(requests).not.toContain(endpoint);
      await page.locator("#token").fill("INVALID-TEST-TOKEN");
      await page.getByRole("button", { name: "Avançar" }).click();
      await expect(page.locator("#token-error")).not.toBeEmpty();
      expect(requests.at(-1)).toBe(endpoint);
      await expect(page.locator("#fullName")).toHaveCount(0);
    }
    await page.getByRole("radio", { name: "Pessoa Física", exact: true }).check();
    await expect(page.locator("#tokenRelation-group")).toHaveCount(0);
    await expect(page.locator("#token")).toHaveCount(0);
    await page.getByRole("radio", { name: "Via Token", exact: true }).check();
    await expect(page.locator("#tokenRelation-group input:checked")).toHaveCount(0);
  });

  for (const registrationType of ["Indicação parceiro", "Enviado corporativo"]) {
    test(`${registrationType} conclui com endereço e sem pagamento`, async ({ page }) => {
      await mockApis(page);
      await page.route("**/api/parceiros**", (route) => route.fulfill({
        json: [{ id: "PAR-TEST", name: "Parceiro Teste" }]
      }));
      const isToken = registrationType === "Enviado corporativo";
      const tokenEndpoint = isToken ? "/api/validate-token-pj" : "/api/validate-token";
      const tokenRequests = [];
      await page.route("**/api/validate-token*", (route) => {
        tokenRequests.push(new URL(route.request().url()).pathname);
        return route.fulfill({
          json: { data: true, ...(isToken ? { turma: { id: "TURMA-001", name: "Turma Playwright", availableSlots: 16 } } : {}) }
        });
      });
      let registrationPayload;
      let paymentRequests = 0;
      let modulosRequests = 0;
      let popups = 0;
      page.on("popup", () => popups++);
      await page.unroute("**/api/modulos**");
      await page.route("**/api/modulos**", (route) => {
        modulosRequests++;
        return route.fulfill({ json: [] });
      });
      await page.route("**/api/payment-link", (route) => {
        paymentRequests++;
        return route.fulfill({ status: 500, json: {} });
      });
      await page.route("**/api/register", async (route) => {
        registrationPayload = route.request().postDataJSON();
        await route.fulfill({ status: 500, json: { error: "Teste de falha" } });
      });
      await page.goto("/");
      await page.getByRole("radio", { name: "Via Token", exact: true }).check();
      await page.getByRole("radio", { name: registrationType, exact: true }).check();
      await page.locator("#token").fill("FULLGAUGE-6EY380IL10CCP3ZANSZZ");
      await page.getByRole("button", { name: "Avançar" }).click();
      await page.locator("#fullName").fill("Pessoa Teste");
      expect(tokenRequests).toEqual([tokenEndpoint]);
      await page.locator("#cpf").fill("956.863.230-11");
      await expect(page.locator("#empresa")).toHaveCount(0);
      await page.locator("#segmento").selectOption("Refrigeração");
      await page.locator("#atuacao").selectOption("Industrial");
      await expect(page.getByLabel("Cidade *", { exact: true })).toHaveCount(1);
      await expect(page.locator("#cidade")).toHaveCount(0);
      await page.locator("#telefone").fill("(51) 98888-7777");
      await page.locator("#email").fill("teste@example.com");
      {
        await page.locator("#cepCobranca").fill("92010-000");
        await expect(page.locator("#enderecoCobranca")).toHaveValue("Rua ViaCEP");
        await page.locator("#numeroEnderecoCobranca").fill("100");
        await page.locator("#complementoCobranca").fill("Sala 2");
        await expect(page.locator("#bairroCobranca")).toHaveValue("Centro");
        await expect(page.locator("#cidadeCobranca")).toHaveValue("Canoas");
        await expect(page.locator("#estadoCobranca")).toHaveValue("RS");
        await page.locator("#paisCobranca").selectOption("BR");
      }
      await page.getByRole("button", { name: "Avançar" }).click();
      if (isToken) await expect(page.locator("#turmas")).toBeDisabled();
      else await page.locator("#turmas").selectOption("TURMA-001");
      await page.getByRole("button", { name: "Avançar" }).click();
      await expect(page.getByText("Etapa 4 de 5")).toBeVisible();
      await expect(page.locator("#stepper")).toContainText("Conclusão");
      await expect(page.locator("#stepper")).not.toContainText("Pagamento");
      await Promise.all([
        page.waitForEvent("popup"),
        page.locator("#termsLink").click()
      ]);
      await page.locator("#termImage").check();
      await page.locator("#termCosts").check();
      popups = 0;
      await page.getByRole("button", { name: "Enviar cadastro" }).click();
      await expect(page.getByRole("button", { name: "Enviar cadastro" })).toBeEnabled();
      await expect(page.getByText("Etapa 4 de 5")).toBeVisible();
      await expect(page.locator("#directCompletionCard")).toHaveCount(0);
      await expect(page.getByRole("heading", { name: "Cadastro enviado com sucesso!" })).toHaveCount(0);
      await page.unroute("**/api/register");
      await page.route("**/api/register", async (route) => {
        registrationPayload = route.request().postDataJSON();
        await route.fulfill({ json: { success: true } });
      });
      await page.getByRole("button", { name: "Enviar cadastro" }).click();
      await expect(page.getByText("Etapa 5 de 5")).toBeVisible();
      await expect(page.locator("#stepTitle")).toHaveText("Conclusão");
      await expect(page.locator("#directCompletionCard")).toBeVisible();
      await expect(page.locator("#directCompletionCard").getByRole("heading", { name: "Cadastro enviado com sucesso!" })).toBeVisible();
      await expect(page.locator("#statusMessage")).toBeEmpty();
      await page.locator('.lang-btn[data-lang="en"]').click();
      await expect(page.locator("#stepTitle")).toHaveText("Completion");
      await expect(page.locator("#stepper")).toContainText("Completion");
      await expect(page.locator("#directCompletionCard").getByRole("heading", { name: "Registration submitted successfully!" })).toBeVisible();
      await page.locator('.lang-btn[data-lang="es"]').click();
      await expect(page.locator("#stepTitle")).toHaveText("Conclusión");
      await expect(page.locator("#stepper")).toContainText("Conclusión");
      await expect(page.locator("#directCompletionCard").getByRole("heading", { name: "¡Registro enviado con éxito!" })).toBeVisible();
      expect(registrationPayload.relacao).toBe(isToken ? "TOKEN" : "PARCEIRO");
      expect(registrationPayload.tipoPessoa).toBe(isToken ? "Enviado corporativo" : "PARCEIRO");
      expect(registrationPayload.turmas).toBe("TURMA-001");
      expect(registrationPayload.cidade).toBe("Canoas");
      if (isToken) expect(registrationPayload.token).toBe("FULLGAUGE-6EY380IL10CCP3ZANSZZ");
      {
        expect(registrationPayload).toMatchObject({
          cepCobranca: "92010-000", enderecoCobranca: "Rua ViaCEP",
          numeroEnderecoCobranca: "100", complementoCobranca: "Sala 2",
          bairroCobranca: "Centro", cidadeCobranca: "Canoas",
          estadoCobranca: "RS", paisCobranca: "BR"
        });
      }
      expect(registrationPayload.formaPagamento).toBeUndefined();
      expect(registrationPayload.listaEspera).toBeUndefined();
      expect(paymentRequests).toBe(0);
      expect(modulosRequests).toBe(0);
      expect(popups).toBe(0);
    });
  }

  test("limpar cadastro reinicia o fluxo na primeira etapa", async ({ page }) => {
    await mockApis(page);
    await page.goto("/?debug");
    await page.getByRole("button", { name: /Fill Individual/ }).click();
    await expect(page.getByRole("radio", { name: "Pessoa Física" })).toBeChecked();

    await page.getByRole("button", { name: "Limpar cadastro" }).click();
    await page.getByRole("button", { name: "Confirmar" }).click();

    await expect(page.getByText("Etapa 1 de 5")).toBeVisible();
    await expect(page.getByRole("radio", { name: "Pessoa Física" })).not.toBeChecked();
    await expect(page.locator("#fullName")).toHaveCount(0);
  });

  test("botões de debug selecionam perfis válidos", async ({ page }) => {
    await mockApis(page);
    await page.goto("/?debug");

    await expect(page.getByRole("button", { name: /Fill Individual/ })).toBeVisible();
    await expect(page.getByRole("button", { name: /Fill Legal Entity/ })).toBeVisible();
    await expect(page.getByRole("button", { name: /Fill Partner/ })).toBeVisible();
    await expect(page.getByRole("button", { name: /Fill Token Registration/ })).toBeVisible();

    await page.getByRole("button", { name: /Fill Individual/ }).click();
    await expect(page.getByRole("radio", { name: "Pessoa Física" })).toBeChecked();

    await page.getByRole("button", { name: /Fill Legal Entity/ }).click();
    await expect(page.getByRole("radio", { name: "Pessoa Jurídica" })).toBeChecked();

    await page.getByRole("button", { name: /Fill Partner/ }).click();
    await expect(page.getByRole("radio", { name: "Indicação parceiro" })).toBeChecked();
    await expect(page.locator("#token")).toBeVisible();

    await page.getByRole("button", { name: /Fill Token Registration/ }).click();
    await expect(page.getByRole("radio", { name: "Enviado corporativo" })).toBeChecked();
    await expect(page.locator("#token")).toHaveValue("FULLGAUGE-6EY380IL10CCP3ZANSZZ");

    await page.getByRole("button", { name: /Fill Legal Entity/ }).click();
    await page.getByRole("button", { name: "Avançar" }).click();
    await page.getByRole("button", { name: /Fill Legal Entity/ }).click();
    await expect(page.locator("#cpf")).toHaveValue("04.252.011/0001-10");
  });

  test("Pessoa Física envia endereço, gera link e conclui após confirmação", async ({ page }) => {
    await mockApis(page, { status: "pending" });
    await page.context().route("https://sandbox.ipag.com.br/link/playwright", (route) =>
      route.fulfill({ contentType: "text/html", body: "<h1>Checkout iPag</h1>" })
    );
    let paymentPayload;
    let registrationPayload;

    await page.route("**/api/payment-link", async (route) => {
      paymentPayload = route.request().postDataJSON();
      await route.fulfill({
        json: {
          success: true,
          link: "https://sandbox.ipag.com.br/link/playwright",
          paymentReference: "FG-PLAYWRIGHT-001"
        }
      });
    });
    await page.route("**/api/register", async (route) => {
      registrationPayload = route.request().postDataJSON();
      await route.fulfill({ json: { success: true } });
    });

    await page.goto("/");
    await selectRegistrationType(page, "Pessoa Física");

    await page.getByLabel("CEP *").fill("92010000");
    await expect(page.getByLabel("País *")).toHaveValue("BR");

    await fillCommonRegistration(page);
  await completeCourseAndTerms(page);

    const taxes = page.getByRole("table", { name: /Impostos do curso/ });
    await expect(taxes).toBeVisible();
    await expect(taxes.getByRole("columnheader")).toHaveCount(2);
    await expect(taxes.getByRole("columnheader", { name: "Pessoa Física", exact: true })).toBeVisible();
    await expect(taxes.getByRole("rowheader", { name: "ISSQN", exact: true })).toBeVisible();
    await expect(taxes.getByRole("row", { name: /Líquido a pagar|Valor do curso/ })).toHaveCount(0);
    await expect(taxes.getByRole("rowheader", { name: "Retenções", exact: true })).toBeVisible();
    await expect(page.locator(".payment-step-total")).toContainText("1.200,00");
    await page.getByRole("radio", { name: "Pix" }).check();
    let popups = 0;
    page.on("popup", () => popups++);
    await page.getByRole("button", { name: "Avançar" }).click();
    await expect(page.getByRole("heading", { name: "Aguardando pagamento" })).toBeVisible();
    expect(popups).toBe(0);
    await expect(page.locator(".payment-awaiting-loader-wrap")).toBeVisible();
    await expect(page.locator(".payment-awaiting-link")).toHaveAttribute("href", "https://sandbox.ipag.com.br/link/playwright");
    await expect(page.locator("#wizardContent")).toBeHidden();
    await page.unroute("**/api/payment-status**");
    await page.route("**/api/payment-status**", (route) =>
      route.fulfill({ json: { success: true, status: "confirmed", confirmed: true } })
    );
    expect(paymentPayload.turnstileToken).toBe("playwright-turnstile-token");
    expect(paymentPayload.expectedAmount).toBe(1200);
    expect(paymentPayload.enderecoCobranca).toBe("Rua dos Testes");
    expect(paymentPayload.cepCobranca).toBe("92010-000");
    expect(paymentPayload.paisCobranca).toBe("BR");

    await expect(page.getByRole("heading", { name: "Cadastro enviado com sucesso!" })).toBeVisible({ timeout: 10000 });
    expect(registrationPayload).toBeUndefined();
  });

  test("Pessoa Jurídica exibe vagas desejadas e país adicional", async ({ page }) => {
    await mockApis(page, { status: "pending" });
    await page.route("https://pay.test/link", (route) =>
      route.fulfill({ contentType: "text/html", body: "<title>iPag checkout</title>" })
    );
    let paymentPayload;
    let registrationPayload;
    await page.route("**/api/payment-link", async (route) => {
      paymentPayload = route.request().postDataJSON();
      await route.fulfill({ json: { success: true, link: "https://pay.test/link", paymentReference: "FG-PJ-001", amount: "2180.40" } });
    });
    await page.route("**/api/register", async (route) => {
      registrationPayload = route.request().postDataJSON();
      await route.fulfill({ json: { success: true } });
    });

    await page.goto("/");
    await selectRegistrationType(page, "Pessoa Jurídica");
    await fillCommonRegistration(page, { legalEntity: true });
    await expect(page.locator('#turmas option[value="TURMA-0002"]')).toHaveCount(1);
    await page.getByLabel("Turmas *").selectOption("TURMA-001");
    await completeCourseAndTerms(page, { legalEntity: true });

    await expect(page.getByText("Turma Playwright")).toBeVisible();
    await expect(page.locator("#paymentAmountPerSlot")).toHaveText("R$ 1.090,20");
    await expect(page.locator("#paymentTotalAmount")).toHaveText("R$ 2.180,40");
    const taxes = page.getByRole("table", { name: /Impostos do curso/ });
    await expect(taxes.getByRole("columnheader")).toHaveCount(2);
    await expect(taxes.getByRole("columnheader", { name: "Pessoa Jurídica (Canoas)", exact: true })).toBeVisible();
    await expect(page.getByRole("button", { name: "Avançar" })).toBeVisible();
    await page.getByRole("radio", { name: "Pix" }).check();
    await page.getByRole("button", { name: "Avançar" }).click();
    await expect(page.locator("#statusMessage .payment-awaiting-legal-entity-notice")).toHaveText("Os tokens dos participantes serão liberados após a confirmação do pagamento.");
    await expect(page.getByRole("heading", { name: "Aguardando pagamento" })).toBeVisible();
    await expect(page.locator(".payment-awaiting-link")).toHaveAttribute("href", "https://pay.test/link");
    expect(registrationPayload).toBeUndefined();
    expect(paymentPayload.businessName).toBe("Empresa Playwright Ltda");
    expect(paymentPayload.vagasDesejadas).toBe("2");
    expect(paymentPayload.expectedAmount).toBe(2180.4);
    await page.unroute("**/api/payment-status**");
    await page.route("**/api/payment-status**", (route) =>
      route.fulfill({ json: { success: true, status: "confirmed", confirmed: true } })
    );
    await expect(page.getByRole("heading", { name: "Pagamento confirmado!", exact: true })).toBeVisible({ timeout: 10000 });
    await expect(page.locator("#statusMessage")).toContainText("O pagamento foi confirmado. A confirmação da inscrição será enviada por e-mail.");
    await expect(page.locator("#statusMessage")).not.toContainText("Um link foi enviado");
    await expect(page.locator("#statusMessage")).not.toContainText("Atenção:");
  });

  test("Pessoa Jurídica identificada como estrangeira exibe NIF e Zip Code opcional", async ({ page }) => {
    await mockApis(page);
    await page.goto("/");
    await selectRegistrationType(page, "Pessoa Jurídica");

    await page.getByLabel("Estrangeiro").check();
    await expect(page.getByLabel("NIF *")).toBeVisible();
    await expect(page.getByLabel("NIF *")).toBeEnabled();
    await expect(page.getByLabel("NIF *")).toHaveAttribute("required", "");
    await page.getByLabel("NIF *").fill("ABC123456XYZ");
    await expect(page.getByLabel("NIF *")).toHaveValue("ABC123456XYZ");

    await expect(page.getByLabel("Zip Code")).toBeVisible();
    await expect(page.locator("#cepCobranca")).not.toHaveAttribute("required");
    await page.locator("#cepCobranca").fill("90210-USA");
    await expect(page.locator("#cepCobranca")).toHaveValue("90210-USA");

    await expect(page.locator("#cidadeCobranca")).toHaveAttribute("required", "");
    await expect(page.locator("#estadoCobranca")).toHaveCount(0);
    await expect(page.locator("#paisCobranca")).toHaveAttribute("required", "");
    await expect(page.locator("#enderecoCobranca")).not.toHaveAttribute("required");
    await expect(page.locator("#numeroEnderecoCobranca")).not.toHaveAttribute("required");
    await expect(page.locator("#bairroCobranca")).not.toHaveAttribute("required");

    const expectedOrder = [
      "paisCobranca",
      "cepCobranca",
      "cidadeCobranca",
      "bairroCobranca",
      "enderecoCobranca",
      "numeroEnderecoCobranca",
      "complementoCobranca"
    ];
    const readOrder = () => page.locator("#formFields input, #formFields select").evaluateAll((els) =>
      els.map((el) => el.id).filter((id) => [
        "paisCobranca", "cepCobranca", "cidadeCobranca", "bairroCobranca",
        "enderecoCobranca", "numeroEnderecoCobranca", "complementoCobranca"
      ].includes(id))
    );
    expect(await readOrder()).toEqual(expectedOrder);

    await page.locator('.lang-btn[data-lang="en"]').click();
    expect(await readOrder()).toEqual(expectedOrder);
  });

  test("Pessoa Jurídica aceita e valida CNPJ alfanumérico com máscara", async ({ page }) => {
    await mockApis(page);
    await page.goto("/");
    await selectRegistrationType(page, "Pessoa Jurídica");

    const cnpjInput = page.getByLabel("CNPJ *");
    await cnpjInput.fill("12abc34501de00");
    await expect(cnpjInput).toHaveValue("12.ABC.345/01DE-00");

    await page.getByRole("button", { name: "Avançar" }).click();
    await expect(page.locator("#cpf-error")).toHaveText("Informe um CNPJ válido.");

    await cnpjInput.fill("12abc34501de35");
    await expect(cnpjInput).toHaveValue("12.ABC.345/01DE-35");
    await expect(page.locator("#cpf-error")).toHaveText("");
  });

  test("campo estrangeiro é exibido para Pessoa Física, Pessoa Jurídica e Enviado corporativo", async ({ page }) => {
    await mockApis(page);
    await page.route("**/api/validate-token*", (route) =>
      route.fulfill({
        json: { data: true, turma: { id: "TURMA-001", name: "Turma Playwright", availableSlots: 16 } }
      })
    );
    await page.goto("/");

    await selectRegistrationType(page, "Pessoa Física");
    await expect(page.locator("#estrangeiro")).toBeVisible();
    await expect(page.locator("#estrangeiro")).not.toBeChecked();
    await page.locator('.lang-btn[data-lang="en"]').click();
    await expect(page.getByLabel("Foreigner")).toBeChecked();
    await expect(page.getByLabel("NIF *")).toBeVisible();

    await page.goto("/");
    await page.getByRole("radio", { name: "Via Token", exact: true }).check();
    await page.getByRole("radio", { name: "Indicação parceiro", exact: true }).check();
    await page.locator("#token").fill("FULLGAUGE-6EY380IL10CCP3ZANSZZ");
    await page.getByRole("button", { name: "Avançar" }).click();
    await expect(page.locator("#estrangeiro")).toHaveCount(0);

    await page.goto("/");
    await page.getByRole("radio", { name: "Via Token", exact: true }).check();
    await page.getByRole("radio", { name: "Enviado corporativo", exact: true }).check();
    await page.locator("#token").fill("FULLGAUGE-6EY380IL10CCP3ZANSZZ");
    await page.getByRole("button", { name: "Avançar" }).click();
    await expect(page.locator("#estrangeiro")).toBeVisible();
    await page.locator('.lang-btn[data-lang="en"]').click();
    await expect(page.getByLabel("Foreigner")).toBeChecked();
    await expect(page.getByLabel("NIF *")).toBeVisible();
  });

  test("Pessoa Física (Individual) em inglês ativa modo estrangeiro com NIF e avança até a Etapa 5", async ({ page }) => {
    await mockApis(page);
    let impostosParams = null;
    await page.unroute("**/api/impostos?*");
    await page.route("**/api/impostos?*", (route) => {
      impostosParams = Object.fromEntries(new URL(route.request().url()).searchParams.entries());
      return route.fulfill({
        json: {
          ...taxSimulation("TREIN-0001"),
          cenarioAplicavel: "COMEX",
          cenarioSelecionado: {
            tipo: "COMEX",
            descricao: "Comércio Exterior",
            valorCurso: 1000,
            retencoes: 0,
            liquidoAPagar: 1000,
            impostos: []
          }
        }
      });
    });

    await page.goto("/");
    await page.locator('.lang-btn[data-lang="en"]').click();
    await page.getByRole("radio", { name: "Individual", exact: true }).check();
    await page.getByRole("button", { name: "Next" }).click();

    await expect(page.getByLabel("Foreigner")).toBeChecked();
    await expect(page.getByLabel("NIF *")).toBeVisible();
    await expect(page.locator("#estadoCobranca")).toHaveCount(0);
    await expect(page.locator("#cepCobranca")).not.toHaveAttribute("required");

    await page.locator("#cpf").fill("US123456789");
    await page.locator("#fullName").fill("John Foreigner");
    await page.locator("#segmento").selectOption({ index: 1 });
    await page.locator("#atuacao").selectOption({ index: 1 });
    await page.locator("#telefoneDdi").selectOption("+1");
    await page.locator("#telefone").fill("3055550199");
    await page.locator("#email").fill("john.foreigner@example.com");
    await page.locator("#paisCobranca").selectOption("US");
    await page.locator("#cidadeCobranca").fill("Miami");
    await page.getByRole("button", { name: "Next" }).click();

    await page.locator("#turmas").selectOption("TURMA-001");
    await page.getByRole("button", { name: "Next" }).click();

    await page.locator("#termsLink").click({ noWaitAfter: true }).catch(() => {});
    await page.locator("#termImage").check();
    await page.locator("#termCosts").check();
    await page.getByRole("button", { name: "Next" }).click();

    await expect(page.locator("#paymentTotalAmount")).toHaveText("R$ 1.000,00");
    await expect(page.getByRole("radio", { name: "Pix" })).toHaveCount(0);
    expect(impostosParams).toMatchObject({
      cursoId: "TREIN-0001",
      tipoPessoa: "PF",
      cpf: "US123456789",
      municipio: "Miami",
      pais: "US",
      estrangeiro: "true"
    });
  });

  test("trocar de idioma para espanhol ou ingles marca estrangeiro e exibe NIF para Pessoa Jurídica", async ({ page }) => {
    await mockApis(page);
    await page.goto("/");
    await selectRegistrationType(page, "Pessoa Jurídica");

    await page.locator('.lang-btn[data-lang="es"]').click();
    await expect(page.getByLabel("Extranjero")).toBeChecked();
    await expect(page.getByLabel("NIF *")).toBeVisible();
    await expect(page.getByLabel("NIF *")).toBeEnabled();
    await expect(page.getByLabel("Código Postal")).toBeVisible();

    await page.locator('.lang-btn[data-lang="en"]').click();
    await expect(page.getByLabel("Foreigner")).toBeChecked();
    await expect(page.getByLabel("NIF *")).toBeVisible();
    await expect(page.getByLabel("Zip Code")).toBeVisible();

    await page.locator('.lang-btn[data-lang="pt"]').click();
    await expect(page.getByLabel("Estrangeiro")).not.toBeChecked();
    await expect(page.getByLabel("CNPJ *")).toBeVisible();
    await expect(page.locator("#cepCobranca")).toHaveAttribute("required", "");
  });

  test("selecionar idioma antes de escolher Pessoa Jurídica mantém estrangeiro selecionado na etapa seguinte", async ({ page }) => {
    await mockApis(page);
    await page.goto("/");

    // Troca para espanhol antes de escolher o tipo de inscrição
    await page.locator('.lang-btn[data-lang="es"]').click();
    await expect(page.getByLabel("Particular")).toBeVisible();
    await expect(page.getByLabel("Empresa")).toBeVisible();
    await expect(page.getByLabel("Mediante Token")).toBeVisible();
    await page.getByLabel("Empresa").click();
    await page.getByRole("button", { name: "Avanzar" }).click();

    await expect(page.getByLabel("Extranjero")).toBeChecked();
    await expect(page.getByLabel("NIF *")).toBeVisible();
    await expect(page.getByLabel("NIF *")).toBeEnabled();
    await expect(page.getByLabel("Código Postal")).toBeVisible();
  });

  test("Pessoa Jurídica estrangeira informa bairro em texto livre", async ({ page }) => {
    await mockApis(page);
    await page.goto("/");
    await selectRegistrationType(page, "Pessoa Jurídica");

    await page.getByLabel("Razão Social *").fill("Empresa Estrangeira");
    await page.getByLabel("Estrangeiro").check();

    await expect(page.locator("#bairroCobranca")).toHaveAttribute("type", "text");
    await expect(page.locator("#bairroCobranca")).not.toHaveAttribute("required");
  });

  test("campo telefone não possui máscara para estrangeiro e permite preenchimento livre", async ({ page }) => {
    await mockApis(page);
    await page.goto("/");
    await selectRegistrationType(page, "Pessoa Jurídica");

    // Para brasileiro, aplica máscara
    const phoneInput = page.getByLabel("Telefone / WhatsApp *");
    await phoneInput.fill("51988887777");
    await expect(phoneInput).toHaveValue("(51) 98888-7777");

    // Marca como estrangeiro
    await page.getByLabel("Estrangeiro").check();
    await phoneInput.fill("+1 202 555-0147");
    await expect(phoneInput).toHaveValue("+1 202 555-0147");
  });

  test("estrangeiro exibe apenas Cartão de crédito como forma de pagamento", async ({ page }) => {
    await mockApis(page);
    await page.goto("/");
    await selectRegistrationType(page, "Pessoa Jurídica");

    await page.getByLabel("Estrangeiro").check();
    await page.getByLabel("Razão Social *").fill("Empresa Morales");
    await page.getByLabel("Nome do responsável *").fill("Alejandro Morales");
    await page.getByLabel("NIF *").fill("284591730");
    await page.getByLabel("Telefone / WhatsApp *").fill("+351 912 345 678");
    await page.getByLabel("E-mail *").fill("alejandro@example.com");
    await page.getByLabel("Cidade *").last().fill("Porto");
    await page.getByLabel("País *").selectOption("PT");
    await page.getByRole("button", { name: "Avançar" }).click();

    await completeCourseAndTerms(page, { legalEntity: true });

    await expect(page.getByRole("radio", { name: "Pix" })).toHaveCount(0);
    await expect(page.getByRole("radio", { name: "Cartão de crédito" })).toBeVisible();
    await expect(page.getByRole("radio", { name: "Cartão de crédito" })).toBeChecked();
  });

  test("estrangeiro seleciona DDI separado e concatena DDI + telefone antes de enviar", async ({ page }) => {
    let paymentPayload;
    await mockApis(page, { status: "pending" });
    await page.context().route("https://sandbox.ipag.com.br/link/ddi-test", (route) =>
      route.fulfill({ contentType: "text/html", body: "<h1>Checkout</h1>" })
    );
    await page.route("**/api/payment-link", async (route) => {
      paymentPayload = route.request().postDataJSON();
      await route.fulfill({
        json: {
          success: true,
          link: "https://sandbox.ipag.com.br/link/ddi-test",
          paymentReference: "FG-DDI-001"
        }
      });
    });

    await page.goto("/");
    await selectRegistrationType(page, "Pessoa Jurídica");
    await expect(page.locator("#telefoneDdi")).toHaveCount(0);

    await page.getByLabel("Estrangeiro").check();
    await expect(page.locator("#telefoneDdi")).toBeVisible();

    await page.getByLabel("Razão Social *").fill("Northstar LLC");
    await page.getByLabel("Nome do responsável *").fill("John Doe");
    await page.getByLabel("NIF *").fill("00-0000000");
    await page.locator("#telefoneDdi").selectOption("+1");
    await page.getByLabel("Telefone / WhatsApp *").fill("6507201123");
    await page.getByLabel("E-mail *").fill("john@northstar.example");
    await page.getByLabel("País *").selectOption("US");
    await page.getByLabel("Cidade *").last().fill("Austin");
    await page.getByRole("button", { name: "Avançar" }).click();

    await completeCourseAndTerms(page, { legalEntity: true });

    await page.getByRole("button", { name: "Avançar" }).click();
    await expect(page.getByRole("heading", { name: "Aguardando pagamento" })).toBeVisible();

    expect(paymentPayload.phone).toBe("+1 6507201123");
    expect(paymentPayload.registrationPayload.telefone).toBe("+1 6507201123");
    expect(paymentPayload.registrationPayload.telefoneDdi).toBeUndefined();
  });

  test("modo debug permite simular pagamento e confirmar sem chamar o iPag", async ({ page }) => {
    let paymentPayload;
    let simulatePayload;
    await mockApis(page, { status: "pending" });
    await page.route("**/api/public-config", (route) =>
      route.fulfill({ json: { turnstileSiteKey: "turnstile-test-key", paymentSimulationEnabled: true } })
    );
    await page.route("**/api/payment-link", async (route) => {
      paymentPayload = route.request().postDataJSON();
      await route.fulfill({
        json: {
          success: true,
          simulated: true,
          link: "https://app.test/?simulatedPayment=FG-SIM-001",
          paymentReference: "FG-SIM-001",
          amount: "908.50"
        }
      });
    });
    await page.route("**/api/dev/simulate-payment", async (route) => {
      simulatePayload = route.request().postDataJSON();
      await route.fulfill({
        json: { success: true, simulated: true, status: "paid", paymentReference: "FG-SIM-001" }
      });
    });

    await page.goto("/?debug");
    await selectRegistrationType(page, "Pessoa Física");
    await fillCommonRegistration(page);
    await completeCourseAndTerms(page);

    await page.getByRole("radio", { name: "Pix" }).check();
    await page.getByRole("button", { name: "Simular pagamento (Dev)" }).click();

    expect(paymentPayload.simulatePayment).toBe(true);
    await expect(page.getByRole("button", { name: "Confirmar pagamento simulado (Dev)" })).toBeVisible();

    await page.getByRole("button", { name: "Confirmar pagamento simulado (Dev)" }).click();
    expect(simulatePayload.paymentReference).toBe("FG-SIM-001");
    await expect(page.locator("#statusMessage")).toContainText("Cadastro enviado com sucesso!");
  });

  test("link com ?prefill abre diretamente na etapa 4 com dados anteriores preenchidos", async ({ page }) => {
    await mockApis(page);
    await page.route("**/api/prefill?code=PREFILL123", (route) =>
      route.fulfill({
        json: {
          success: true,
          step: 4,
          lang: "pt",
          data: {
            tipoPessoa: "PJ",
            relacao: "GERAL",
            razaoSocial: "Empresa Prefill Ltda",
            fullName: "Maria Prefill",
            cpf: "04.252.011/0001-10",
            telefone: "(51) 98888-7777",
            email: "maria@prefill.example",
            cepCobranca: "92010-000",
            enderecoCobranca: "Rua dos Testes",
            numeroEnderecoCobranca: "100",
            bairroCobranca: "Centro",
            cidadeCobranca: "Canoas",
            estadoCobranca: "RS",
            paisCobranca: "BR",
            turmas: "TURMA-001",
            vagasDesejadas: "2"
          }
        }
      })
    );

    await page.goto("/?prefill=PREFILL123");
    await expect(page.getByRole("heading", { name: "Termo de Inscrição" })).toBeVisible();

    const cancellationLink = page.locator("#cancellationPolicyLink");
    const termsLink = page.getByRole("link", { name: /Leia os Termos de Uso|Baixar Termos de Uso/ });
    await expect(cancellationLink).toBeVisible();
    await expect(cancellationLink).toHaveAttribute("href", "/docs/politica-de-cancelamento.pdf");
    const cancellationBox = await cancellationLink.boundingBox();
    const termsBox = await termsLink.boundingBox();
    expect(cancellationBox.y).toBeLessThan(termsBox.y);
    const cancellationPdfRes = await page.request.get("/docs/politica-de-cancelamento.pdf");
    expect(cancellationPdfRes.ok()).toBe(true);
    expect(cancellationPdfRes.headers()["content-type"]).toContain("application/pdf");

    await termsLink.click({ noWaitAfter: true }).catch(() => {});
    for (const checkbox of await page.getByRole("checkbox").all()) {
      await checkbox.check();
    }
    await page.getByRole("button", { name: "Avançar" }).click();

    await expect(page.getByRole("heading", { name: "Pagamento" })).toBeVisible();
    await expect(page.getByText("Turma Playwright")).toBeVisible();
  });

  test("link com ?prefill e step 5 abre diretamente na etapa de Pagamento e gera link iPag", async ({ page }) => {
    let paymentLinkPayload;
    await mockApis(page, { status: "pending" });
    await page.route("**/api/prefill?code=WAITLIST5", (route) =>
      route.fulfill({
        json: {
          success: true,
          step: 5,
          lang: "pt",
          data: {
            tipoPessoa: "PJ",
            razaoSocial: "Empresa Lista Espera Ltda",
            fullName: "Maria Lista Espera",
            cpf: "04252011000110",
            telefone: "5551988887777",
            email: "maria.espera@prefill.example",
            cepCobranca: "92010000",
            enderecoCobranca: "Rua dos Testes",
            numeroEnderecoCobranca: "100",
            bairroCobranca: "Centro",
            cidadeCobranca: "Canoas",
            estadoCobranca: "Rio Grande do Sul",
            paisCobranca: "Brasil",
            turmas: "TURMA-001"
          }
        }
      })
    );
    await page.route("**/api/payment-link", async (route) => {
      paymentLinkPayload = route.request().postDataJSON();
      await route.fulfill({
        json: {
          success: true,
          link: "https://pay.test/waitlist-link",
          paymentReference: "FG-WAITLIST-001",
          amount: 1090.2
        }
      });
    });

    await page.goto("/?prefill=WAITLIST5");
    await expect(page.getByRole("heading", { name: "Pagamento" })).toBeVisible();
    await expect(page.getByText("Etapa 5 de 5")).toBeVisible();
    await expect(page.getByText("Turma Playwright")).toBeVisible();
    await expect(page.locator("#paymentTotalAmount")).toHaveText(/1\.090,20/);

    await page.getByRole("radio", { name: "Pix" }).check();
    await expect(page.getByRole("button", { name: "Avançar" })).toBeEnabled();
    await page.getByRole("button", { name: "Avançar" }).click();

    expect(paymentLinkPayload.tipoPessoa).toBe("PJ");
    expect(paymentLinkPayload.vagasDesejadas).toBe("1");
    expect(paymentLinkPayload.phone).toBe("(51) 98888-7777");
    expect(paymentLinkPayload.estadoCobranca).toBe("RS");
    expect(paymentLinkPayload.paisCobranca).toBe("BR");
    expect(paymentLinkPayload.turmas).toBe("TURMA-001");
    expect(paymentLinkPayload.paymentMethod).toBe("pix");
    await expect(page.locator("#statusMessage")).toContainText("Aguardando pagamento");
    await expect(page.getByRole("link", { name: "Pagar agora" })).toHaveAttribute("href", "https://pay.test/waitlist-link");
  });

  test("turma sem vagas permite solicitar lista de espera sem abrir pagamento", async ({ page }) => {
    let registerPayload;
    await mockApis(page, { status: "pending" });
    await page.route("**/api/register", async (route) => {
      registerPayload = route.request().postDataJSON();
      await route.fulfill({ json: { success: true } });
    });
    await page.route("**/api/payment-link", (route) =>
      route.fulfill({ json: { success: true, link: "https://pay.test/link" } })
    );

    await page.goto("/");
    await selectRegistrationType(page, "Pessoa Física");

    await page.getByLabel("CEP *").fill("92010000");
    await expect(page.getByLabel("País *")).toHaveValue("BR");

    await fillCommonRegistration(page);
    await page.getByLabel("Turmas *").selectOption("TURMA-0002");
    await page.getByLabel(/Esta turma está sem vagas/).check();
    await page.getByRole("button", { name: "Avançar" }).click();

    const termsLink = page.getByRole("link", { name: /Leia os Termos de Uso|Baixar Termos de Uso/ });
    await termsLink.click({ noWaitAfter: true }).catch(() => {});
    await page.getByRole("checkbox").all().then(async (checkboxes) => {
      for (const checkbox of checkboxes) await checkbox.check();
    });
    await page.getByRole("button", { name: "Avançar" }).click();

    await expect(page.getByText("Etapa 5 de 5")).toBeVisible();
    await expect(page.locator("#stepTitle")).toHaveText("Conclusão");
    await expect(page.locator("#directCompletionCard").getByRole("heading", { name: "Solicitação enviada com sucesso!" })).toBeVisible();
    await expect(page.locator("#statusMessage")).toBeEmpty();
    expect(registerPayload.listaEspera).toBe(true);
    expect(registerPayload.turmas).toBe("TURMA-0002");
  });

  test("Pessoa Jurídica em turma sem vagas exibe comunicado de 1 vaga na lista de espera", async ({ page }) => {
    let registerPayload;
    await mockApis(page, { status: "pending" });
    await page.route("**/api/register", async (route) => {
      registerPayload = route.request().postDataJSON();
      await route.fulfill({ json: { success: true } });
    });

    await page.goto("/");
    await selectRegistrationType(page, "Pessoa Jurídica");
    await fillCommonRegistration(page, { legalEntity: true });
    await page.getByLabel("Turmas *").selectOption("TURMA-0002");
    await expect(page.locator("#vagasDesejadas")).toHaveCount(0);
    await expect(page.locator("#waiting-list-pj-note")).toHaveText("Para Pessoa Jurídica, será aberta apenas 1 vaga na lista de espera.");
    await page.getByLabel(/Esta turma está sem vagas/).check();
    await page.getByRole("button", { name: "Avançar" }).click();

    const termsLink = page.getByRole("link", { name: /Leia os Termos de Uso|Baixar Termos de Uso/ });
    await termsLink.click({ noWaitAfter: true }).catch(() => {});
    await page.getByRole("checkbox").all().then(async (checkboxes) => {
      for (const checkbox of checkboxes) await checkbox.check();
    });
    await page.getByRole("button", { name: "Avançar" }).click();

    await expect(page.getByText("Etapa 5 de 5")).toBeVisible();
    await expect(page.locator("#stepTitle")).toHaveText("Conclusão");
    await expect(page.locator("#directCompletionCard").getByRole("heading", { name: "Solicitação enviada com sucesso!" })).toBeVisible();
    await expect(page.locator("#statusMessage")).toBeEmpty();
    expect(registerPayload.listaEspera).toBe(true);
    expect(registerPayload.tipoPessoa).toBe("PJ");
    expect(registerPayload.turmas).toBe("TURMA-0002");
    expect(registerPayload.vagasDesejadas).toBe("1");
  });

  test("trocar de turma sem vagas para turma com vagas limpa listaEspera e segue para pagamento", async ({ page }) => {
    await mockApis(page);
    await page.goto("/");
    await selectRegistrationType(page, "Pessoa Física");
    await fillCommonRegistration(page);

    await page.getByLabel("Turmas *").selectOption("TURMA-0002");
    await page.getByLabel(/Esta turma está sem vagas/).check();
    await page.getByLabel("Turmas *").selectOption("TURMA-001");
    await expect(page.locator("#waiting-list-card")).toHaveCount(0);
    await page.getByRole("button", { name: "Avançar" }).click();

    const termsLink = page.getByRole("link", { name: /Leia os Termos de Uso|Baixar Termos de Uso/ });
    await termsLink.click({ noWaitAfter: true }).catch(() => {});
    for (const checkbox of await page.getByRole("checkbox").all()) {
      await checkbox.check();
    }
    await page.getByRole("button", { name: "Avançar" }).click();
    await expect(page.getByRole("heading", { name: "Pagamento" })).toBeVisible();
  });
});

for (const label of ["Pessoa Física", "Pessoa Jurídica", "Indicação parceiro", "Enviado corporativo"]) {
  test(`exibe tipo escolhido no progresso: ${label}`, async ({ page }) => {
    await mockApis(page);
    await page.goto("/");
    const summary = page.locator("#registrationTypeSummary");
    await expect(summary).toBeHidden();
    const viaToken = ["Indicação parceiro", "Enviado corporativo"].includes(label);
    if (viaToken) await page.getByRole("radio", { name: "Via Token", exact: true }).check();
    await page.getByRole("radio", { name: label, exact: true }).check();
    await expect(summary).toHaveText(`Tipo de cadastro: ${label}`);
    if (!viaToken) {
      await page.getByRole("button", { name: "Avançar", exact: true }).click();
      await expect(summary).toHaveText(`Tipo de cadastro: ${label}`);
      await page.getByRole("button", { name: "Voltar", exact: true }).click();
      const other = label === "Pessoa Física" ? "Pessoa Jurídica" : "Pessoa Física";
      await page.getByRole("radio", { name: other, exact: true }).check();
      await expect(summary).toHaveText(`Tipo de cadastro: ${other}`);
      await page.locator('.lang-btn[data-lang="en"]').click();
      await expect(summary).toHaveText(`Registration type: ${other === "Pessoa Física" ? "Individual" : "Legal entity"}`);
    }
  });
}

test("falha na consulta de impostos permite tentar novamente sem exibir valores fixos", async ({ page }) => {
  await mockApis(page);
  await page.route("**/api/impostos?*", (route) => route.fulfill({ status: 502, json: { error: "Indisponível", code: "tax_upstream_http", upstreamStatus: 401 } }));
  await page.goto("/");
  await selectRegistrationType(page, "Pessoa Física");
  await fillCommonRegistration(page);
  await completeCourseAndTerms(page);
  await expect(page.getByText("Não foi possível carregar os impostos.", { exact: false })).toBeVisible();
  await expect(page.locator("#paymentTaxes")).toContainText("Serviço externo: HTTP 401.");
  await expect(page.locator(".payment-tax-table")).toHaveCount(0);
  await page.unroute("**/api/impostos?*");
  await page.route("**/api/impostos?*", (route) => route.fulfill({ json: taxSimulation("TREIN-0001") }));
  await page.getByRole("button", { name: "Tentar novamente", exact: true }).click();
  await expect(page.getByRole("table", { name: /Impostos do curso/ })).toBeVisible();
});

test("resumo aguarda a simulação com animação e bloqueia pagamento até receber os valores", async ({ page }) => {
  await mockApis(page);
  let release;
  const pending = new Promise((resolve) => { release = resolve; });
  await page.route("**/api/impostos?*", async (route) => {
    await pending;
    await route.fulfill({ json: taxSimulation("TREIN-0001") });
  });
  await page.goto("/");
  await selectRegistrationType(page, "Pessoa Física");
  await fillCommonRegistration(page);
  await completeCourseAndTerms(page);
  await expect(page.locator(".payment-tax-loading .payment-awaiting-loader")).toBeVisible();
  expect(await page.locator(".payment-tax-loading .payment-awaiting-loader").evaluate((el) => getComputedStyle(el).animationName)).toBe("payment-awaiting-spin");
  await expect(page.locator("#paymentTaxes")).toHaveAttribute("aria-busy", "true");
  await expect(page.locator("#paymentTotalAmount")).toHaveText("Carregando...");
  await page.getByRole("radio", { name: "Pix" }).check();
  await expect(page.getByRole("button", { name: "Avançar" })).toBeDisabled();
  release();
  await expect(page.locator("#paymentTotalAmount")).toHaveText("R$ 1.200,00");
  await expect(page.locator("#paymentAmountPerSlot")).toHaveText("R$ 1.200,00");
  await expect(page.locator("#paymentTaxes")).toHaveAttribute("aria-busy", "false");
  await expect(page.locator(".payment-tax-loading")).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Avançar" })).toBeEnabled();
});

test("preço alterado atualiza o resumo e exige nova confirmação antes do checkout", async ({ page }) => {
  await mockApis(page);
  await page.goto("/");
  await selectRegistrationType(page, "Pessoa Física");
  await fillCommonRegistration(page);
  await completeCourseAndTerms(page);
  await expect(page.locator("#paymentTotalAmount")).toHaveText("R$ 1.200,00");
  await page.unroute("**/api/impostos?*");
  const updated = taxSimulation("TREIN-0001");
  updated.cenarios[0].liquidoAPagar = 1500;
  updated.cenarios[0].valorCurso = 1500;
  await page.route("**/api/impostos?*", (route) => route.fulfill({ json: updated }));
  await page.route("**/api/payment-link", (route) => {
    expect(route.request().postDataJSON().expectedAmount).toBe(1200);
    return route.fulfill({ status: 409, json: { error: "Valor alterado" } });
  });
  await page.getByRole("radio", { name: "Pix" }).check();
  await page.getByRole("button", { name: "Avançar" }).click();
  await expect(page.locator("#paymentTotalAmount")).toHaveText("R$ 1.500,00");
  await expect(page.locator("#statusMessage")).toContainText("O valor mudou. Confira o resumo atualizado antes de continuar.");
  await expect(page.getByRole("button", { name: "Avançar" })).toBeEnabled();
});

test("Pessoa Jurídica fora de Canoas exibe somente a coluna do seu cenário", async ({ page }) => {
  await mockApis(page);
  await page.goto("/");
  await selectRegistrationType(page, "Pessoa Jurídica");
  await fillCommonRegistration(page, { legalEntity: true, city: "Porto Alegre" });
  await completeCourseAndTerms(page, { legalEntity: true });
  const taxes = page.getByRole("table", { name: /Impostos do curso/ });
  await expect(taxes.getByRole("columnheader")).toHaveCount(2);
  await expect(taxes.getByRole("columnheader", { name: "Pessoa Jurídica", exact: true })).toBeVisible();
  await expect(page.locator("#paymentTotalAmount")).toHaveText("R$ 2.252,40");
});

test("Pessoa Jurídica de Canoas sem retenção municipal respeita cenarioSelecionado e cenarioAplicavel do Power Automate", async ({ page }) => {
  await mockApis(page, { status: "pending" });
  await page.route("https://pay.test/link", (route) =>
    route.fulfill({ contentType: "text/html", body: "<title>iPag checkout</title>" })
  );
  await page.unroute("**/api/impostos?*");
  await page.route("**/api/impostos?*", (route) => {
    const base = taxSimulation("TREIN-0001");
    return route.fulfill({
      json: {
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
      }
    });
  });

  let paymentPayload;
  await page.route("**/api/payment-link", async (route) => {
    paymentPayload = route.request().postDataJSON();
    await route.fulfill({ json: { success: true, link: "https://pay.test/link", paymentReference: "FG-PJ-NOCANOAS", amount: "1895.66" } });
  });

  await page.goto("/");
  await selectRegistrationType(page, "Pessoa Jurídica");
  await fillCommonRegistration(page, { legalEntity: true, city: "Canoas" });
  await completeCourseAndTerms(page, { legalEntity: true });

  const taxes = page.getByRole("table", { name: /Impostos do curso/ });
  await expect(taxes.getByRole("columnheader", { name: "Pessoa Jurídica", exact: true })).toBeVisible();
  await expect(taxes.getByRole("columnheader", { name: "Pessoa Jurídica (Canoas)", exact: true })).toHaveCount(0);
  await expect(page.locator("#paymentAmountPerSlot")).toHaveText("R$ 947,83");
  await expect(page.locator("#paymentTotalAmount")).toHaveText("R$ 1.895,66");

  await page.getByRole("radio", { name: "Pix" }).check();
  await page.getByRole("button", { name: "Avançar" }).click();
  await expect(page.getByRole("heading", { name: "Aguardando pagamento" })).toBeVisible();
  expect(paymentPayload.expectedAmount).toBe(1895.66);
});

test("Pessoa Jurídica estrangeira respeita cenário COMEX quando cenarioAplicavel é COMEX", async ({ page }) => {
  await mockApis(page, { status: "pending" });
  await page.route("https://pay.test/link", (route) =>
    route.fulfill({ contentType: "text/html", body: "<title>iPag checkout</title>" })
  );
  await page.unroute("**/api/impostos?*");
  await page.route("**/api/impostos?*", (route) => {
    const base = taxSimulation("TREIN-0001");
    return route.fulfill({
      json: {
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
      }
    });
  });

  let paymentPayload;
  await page.route("**/api/payment-link", async (route) => {
    paymentPayload = route.request().postDataJSON();
    await route.fulfill({ json: { success: true, link: "https://pay.test/link", paymentReference: "FG-COMEX-001", amount: "2000.00" } });
  });

  await page.goto("/");
  await selectRegistrationType(page, "Pessoa Jurídica");
  await page.getByLabel("Estrangeiro").check();
  await page.getByLabel("Nome do responsável *").fill("Foreign Responsible");
  await page.getByLabel("Razão Social *").fill("Foreign Corp LLC");
  await page.getByLabel("NIF *").fill("US123456789");
  await page.getByLabel("Cidade *").first().fill("Miami");
  await page.locator("#telefoneDdi").selectOption("+1");
  await page.locator("#telefone").fill("3055550100");
  await page.getByLabel("E-mail *").fill("comex@example.com");
  await page.getByLabel("País *").selectOption("US");
  await page.getByLabel("Cidade *").last().fill("Miami");
  await page.getByRole("button", { name: "Avançar" }).click();

  await completeCourseAndTerms(page, { legalEntity: true });

  const taxes = page.getByRole("table", { name: /Impostos do curso/ });
  await expect(taxes.getByRole("columnheader", { name: "COMEX", exact: true })).toBeVisible();
  await expect(page.locator("#paymentAmountPerSlot")).toHaveText("R$ 1.000,00");
  await expect(page.locator("#paymentTotalAmount")).toHaveText("R$ 2.000,00");

  await page.getByRole("radio", { name: "Cartão de crédito" }).check();
  await page.getByRole("button", { name: "Avançar" }).click();
  await expect(page.getByRole("heading", { name: "Aguardando pagamento" })).toBeVisible();
  expect(paymentPayload.expectedAmount).toBe(2000);
});

test("falha ao carregar turmas exibe erro com nova tentativa na Etapa 3 sem mostrar ausência de vagas", async ({ page }) => {
  await mockApis(page);
  await page.unroute("**/api/turmas**");
  let turmasCalls = 0;
  let failTurmas = true;
  await page.route("**/api/turmas**", (route) => {
    turmasCalls += 1;
    if (failTurmas) {
      return route.fulfill({ status: 500, json: { error: "Power Automate indisponível" } });
    }
    return route.fulfill({
      json: {
        data: [
          { id: "TURMA-001", name: "Turma Playwright", availableSlots: 16 }
        ]
      }
    });
  });

  await page.goto("/");
  await selectRegistrationType(page, "Pessoa Jurídica");
  await fillCommonRegistration(page, { legalEntity: true });

  expect(turmasCalls).toBeGreaterThanOrEqual(2);
  await expect(page.locator("#turma-availability-helper")).toContainText("Não foi possível carregar as turmas.");
  await expect(page.locator("#turma-availability-helper")).not.toContainText("Nenhuma turma com vagas disponíveis.");

  failTurmas = false;
  await page.getByRole("button", { name: "Tentar novamente", exact: true }).click();
  await expect(page.locator("#turmas option[value=\"TURMA-001\"]")).toHaveCount(1);
  await expect(page.locator("#turma-availability-helper")).toHaveText("Selecione uma turma para consultar as vagas.");
});

test("Pessoa Física preenche dados automaticamente quando CPF existe em FG_TRAININGCUSTOMER", async ({ page }) => {
  await mockApis(page);
  await page.unroute("**/api/validate-cpf-cnpj");
  let requestedBody;
  let viacepCalls = 0;
  await page.unroute("https://viacep.com.br/ws/*/json/");
  await page.route("https://viacep.com.br/ws/*/json/", (route) => {
    viacepCalls += 1;
    return route.fulfill({ json: {} });
  });
  await page.route("**/api/validate-cpf-cnpj", async (route) => {
    requestedBody = route.request().postDataJSON();
    await route.fulfill({
      json: {
        sucess: true,
        exists: true,
        nome: "João Cadastrado",
        razaoSocial: "Empresa Ignorada PF",
        email: "joao.cadastrado@example.com",
        telefone: "51999998888",
        cep: "92010000",
        endereco: "Av. Guilherme Schell",
        numero: "500",
        complemento: "Bloco B",
        bairro: "Centro",
        cidade: "Canoas",
        estado: "RS",
        pais: "BR"
      }
    });
  });

  await page.goto("/");
  await selectRegistrationType(page, "Pessoa Física");
  await expect(page.locator("#formFields input").first()).toHaveAttribute("id", "cpf");
  await page.locator("#cpf").fill("956.863.230-11");

  await expect(page.locator("#cpf-helper")).toHaveText("Cadastro encontrado e preenchido automaticamente.");
  expect(typeof requestedBody.cpf_cnpj).toBe("string");
  expect(requestedBody.cpf_cnpj).toBe("95686323011");

  await expect(page.locator("#fullName")).toHaveValue("João Cadastrado");
  await expect(page.locator("#fullName")).toBeDisabled();
  await expect(page.locator("#email")).toHaveValue("joao.cadastrado@example.com");
  await expect(page.locator("#email")).toBeDisabled();
  await expect(page.locator("#telefone")).toHaveValue("(51) 99999-8888");
  await expect(page.locator("#telefone")).toBeDisabled();
  await expect(page.locator("#cepCobranca")).toHaveValue("92010-000");
  await expect(page.locator("#cepCobranca")).toBeDisabled();
  await expect(page.locator("#enderecoCobranca")).toHaveValue("Av. Guilherme Schell");
  await expect(page.locator("#enderecoCobranca")).toBeDisabled();
  await expect(page.locator("#numeroEnderecoCobranca")).toHaveValue("500");
  await expect(page.locator("#numeroEnderecoCobranca")).toBeDisabled();
  await expect(page.locator("#complementoCobranca")).toHaveValue("Bloco B");
  await expect(page.locator("#complementoCobranca")).toBeDisabled();
  await expect(page.locator("#bairroCobranca")).toHaveValue("Centro");
  await expect(page.locator("#bairroCobranca")).toBeDisabled();
  await expect(page.locator("#cidadeCobranca")).toHaveValue("Canoas");
  await expect(page.locator("#cidadeCobranca")).toBeDisabled();
  await expect(page.locator("#estadoCobranca")).toHaveValue("RS");
  await expect(page.locator("#estadoCobranca")).toBeDisabled();
  await expect(page.locator("#paisCobranca")).toHaveValue("BR");
  await expect(page.locator("#paisCobranca")).toBeDisabled();
  await expect(page.locator("#cpf")).toBeEnabled();
  expect(viacepCalls).toBe(0);
});

test("Pessoa Jurídica preenche razão social, responsável e endereço quando CNPJ existe e mantém campo vazio editável", async ({ page }) => {
  await mockApis(page);
  await page.unroute("**/api/validate-cpf-cnpj");
  let requestedBody;
  await page.route("**/api/validate-cpf-cnpj", async (route) => {
    requestedBody = route.request().postDataJSON();
    await route.fulfill({
      json: {
        sucess: true,
        exists: true,
        nome: "Responsável Base",
        razaoSocial: "Empresa Base Ltda",
        email: "contato@empresabase.com.br",
        telefone: "+55 51 98765-4321",
        cep: "92010-000",
        endereco: "Rua Industrial",
        numero: "1000",
        complemento: "",
        bairro: "Fátima",
        cidade: "Canoas",
        estado: "Rio Grande do Sul",
        pais: "Brasil"
      }
    });
  });

  await page.goto("/");
  await selectRegistrationType(page, "Pessoa Jurídica");
  await expect(page.locator("#formFields input").first()).toHaveAttribute("id", "cpf");
  await page.locator("#cpf").fill("04.252.011/0001-10");

  await expect(page.locator("#cpf-helper")).toHaveText("Cadastro encontrado e preenchido automaticamente.");
  expect(typeof requestedBody.cpf_cnpj).toBe("string");
  expect(requestedBody.cpf_cnpj).toBe("04252011000110");

  await expect(page.locator("#fullName")).toHaveValue("Responsável Base");
  await expect(page.locator("#fullName")).toBeDisabled();
  await expect(page.locator("#razaoSocial")).toHaveValue("Empresa Base Ltda");
  await expect(page.locator("#razaoSocial")).toBeDisabled();
  await expect(page.locator("#email")).toHaveValue("contato@empresabase.com.br");
  await expect(page.locator("#email")).toBeDisabled();
  await expect(page.locator("#telefone")).toHaveValue("(51) 98765-4321");
  await expect(page.locator("#telefone")).toBeDisabled();
  await expect(page.locator("#cepCobranca")).toHaveValue("92010-000");
  await expect(page.locator("#cepCobranca")).toBeDisabled();
  await expect(page.locator("#enderecoCobranca")).toHaveValue("Rua Industrial");
  await expect(page.locator("#enderecoCobranca")).toBeDisabled();
  await expect(page.locator("#numeroEnderecoCobranca")).toHaveValue("1000");
  await expect(page.locator("#numeroEnderecoCobranca")).toBeDisabled();
  await expect(page.locator("#complementoCobranca")).toHaveValue("");
  await expect(page.locator("#complementoCobranca")).toBeEnabled();
  await expect(page.locator("#bairroCobranca")).toHaveValue("Fátima");
  await expect(page.locator("#bairroCobranca")).toBeDisabled();
  await expect(page.locator("#cidadeCobranca")).toHaveValue("Canoas");
  await expect(page.locator("#cidadeCobranca")).toBeDisabled();
  await expect(page.locator("#estadoCobranca")).toHaveValue("RS");
  await expect(page.locator("#estadoCobranca")).toBeDisabled();
  await expect(page.locator("#paisCobranca")).toHaveValue("BR");
  await expect(page.locator("#paisCobranca")).toBeDisabled();
  await expect(page.locator("#estrangeiro")).toBeDisabled();
});

test("CPF inexistente mantém campos digitados e cadastro estrangeiro com NIF não consulta CPF/CNPJ", async ({ page }) => {
  await mockApis(page);
  let lookupCalls = 0;
  await page.unroute("**/api/validate-cpf-cnpj");
  await page.route("**/api/validate-cpf-cnpj", async (route) => {
    lookupCalls += 1;
    await route.fulfill({
      json: {
        sucess: true,
        exists: false,
        nome: "",
        razaoSocial: "",
        email: "",
        telefone: "",
        cep: "",
        endereco: "",
        numero: "",
        complemento: "",
        bairro: "",
        cidade: "",
        estado: "",
        pais: ""
      }
    });
  });

  await page.goto("/");
  await selectRegistrationType(page, "Pessoa Jurídica");
  await page.locator("#fullName").fill("Nome Mantido");
  await page.locator("#cpf").fill("04.252.011/0001-10");
  await expect.poll(() => lookupCalls).toBe(1);
  await expect(page.locator("#cpf-helper")).toHaveText("");
  await expect(page.locator("#fullName")).toHaveValue("Nome Mantido");

  await page.getByLabel("Estrangeiro").check();
  await page.locator("#cpf").fill("US123456789");
  await page.waitForTimeout(350);
  expect(lookupCalls).toBe(1);
});

test("diversos CPFs e CNPJs fakes (numéricos e alfanuméricos) avançam até Etapa 3, recarregam a página e continuam", async ({ page }) => {
  const existingDocs = new Map([
    ["95686323011", {
      sucess: true, exists: true, nome: "Ana Fake", razaoSocial: "",
      email: "ana@example.com", telefone: "51999991111", cep: "92010000",
      endereco: "Rua Um", numero: "10", complemento: "Apto 1",
      bairro: "Centro", cidade: "Canoas", estado: "RS", pais: "BR"
    }],
    ["04252011000110", {
      sucess: true, exists: true, nome: "Carlos PJ", razaoSocial: "Empresa Fake Um Ltda",
      email: "carlos@empresa1.com", telefone: "51999992222", cep: "92010000",
      endereco: "Av. Dois", numero: "200", complemento: "",
      bairro: "Industrial", cidade: "Canoas", estado: "RS", pais: "BR"
    }],
    ["12ABC34501DE35", {
      sucess: true, exists: true, nome: "Marina Alfanum", razaoSocial: "Alfa Tech S.A.",
      email: "marina@alfatech.com", telefone: "+55 51 98888-3333", cep: "92010000",
      endereco: "Rua Alfanumérica", numero: "300", complemento: "Conj 5",
      bairro: "Centro", cidade: "Canoas", estado: "Rio Grande do Sul", pais: "Brasil"
    }]
  ]);

  await mockApis(page);
  await page.unroute("**/api/validate-cpf-cnpj");
  await page.route("**/api/validate-cpf-cnpj", async (route) => {
    const { cpf_cnpj } = route.request().postDataJSON();
    const hit = existingDocs.get(cpf_cnpj);
    await route.fulfill({
      json: hit || {
        sucess: true, exists: false, nome: "", razaoSocial: "", email: "", telefone: "",
        cep: "", endereco: "", numero: "", complemento: "", bairro: "", cidade: "", estado: "", pais: ""
      }
    });
  });

  const scenarios = [
    { tipo: "Pessoa Física", doc: "956.863.230-11", exists: true, isPj: false },
    { tipo: "Pessoa Física", doc: "529.982.247-25", exists: false, isPj: false },
    { tipo: "Pessoa Física", doc: "111.444.777-35", exists: false, isPj: false },
    { tipo: "Pessoa Jurídica", doc: "04.252.011/0001-10", exists: true, isPj: true },
    { tipo: "Pessoa Jurídica", doc: "11.222.333/0001-81", exists: false, isPj: true },
    { tipo: "Pessoa Jurídica", doc: "12.ABC.345/01DE-35", exists: true, isPj: true }
  ];

  await page.goto("/");

  for (let i = 0; i < scenarios.length; i++) {
    const scenario = scenarios[i];
    if (i > 0) {
      await page.reload();
    }

    await expect(page.getByText("Etapa 1 de 5")).toBeVisible();
    await selectRegistrationType(page, scenario.tipo);
    await expect(page.locator("#formFields input").first()).toHaveAttribute("id", "cpf");

    await page.locator("#cpf").fill(scenario.doc);

    if (scenario.exists) {
      await expect(page.locator("#cpf-helper")).toHaveText("Cadastro encontrado e preenchido automaticamente.");
      await expect(page.locator("#fullName")).toBeDisabled();
      if (!scenario.isPj) {
        await page.getByLabel("Segmento *").selectOption("Refrigeração");
        await page.getByLabel("Atuação *").selectOption("Industrial");
      }
    } else {
      await expect(page.locator("#fullName")).toBeEnabled();
      if (scenario.isPj) {
        await page.getByLabel("Nome do responsável *").fill("Responsável Manual");
        await page.getByLabel("Razão Social *").fill("Empresa Manual Ltda");
      } else {
        await page.getByLabel("Nome Completo *").fill("Pessoa Manual");
        await page.getByLabel("Segmento *").selectOption("Refrigeração");
        await page.getByLabel("Atuação *").selectOption("Industrial");
      }
      await page.getByLabel("Telefone / WhatsApp *").fill("(51) 98888-7777");
      await page.getByLabel("E-mail *").fill("manual@example.com");
      await page.getByLabel("CEP *").fill("92010-000");
      await expect(page.getByLabel("Rua / Logradouro *")).toHaveValue("Rua ViaCEP");
      await page.getByLabel("Número *").fill("50");
      await page.getByLabel("País *").selectOption("BR");
    }

    await page.getByRole("button", { name: "Avançar" }).click();
    await expect(page.getByRole("heading", { name: "Turmas" })).toBeVisible();
    await expect(page.getByText("Etapa 3 de 5")).toBeVisible();
    await expect(page.locator("#turmas")).toBeVisible();
  }
});

test("Indicação parceiro não exibe Disponibilidade sob consulta quando turma não informa vagas", async ({ page }) => {
  await mockApis(page);
  await page.unroute("**/api/turmas**");
  await page.route("**/api/turmas**", (route) =>
    route.fulfill({ json: { data: [{ id: "TURMA-SEM-INFO", name: "Turma Parceiro" }] } })
  );
  await page.route("**/api/parceiros**", (route) =>
    route.fulfill({ json: [{ id: "PAR-TEST", name: "Parceiro Teste" }] })
  );
  await page.route("**/api/validate-token*", (route) =>
    route.fulfill({ json: { data: true } })
  );

  await page.goto("/");
  await page.getByRole("radio", { name: "Via Token", exact: true }).check();
  await page.getByRole("radio", { name: "Indicação parceiro", exact: true }).check();
  await page.locator("#token").fill("FULLGAUGE-6EY380IL10CCP3ZANSZZ");
  await page.getByRole("button", { name: "Avançar" }).click();

  await page.locator("#cpf").fill("956.863.230-11");
  await page.locator("#fullName").fill("Parceiro Teste");
  await expect(page.locator("#empresa")).toHaveCount(0);
  await page.locator("#segmento").selectOption("Refrigeração");
  await page.locator("#atuacao").selectOption("Industrial");
  await page.locator("#telefone").fill("(51) 98888-7777");
  await page.locator("#email").fill("parceiro@example.com");
  await page.locator("#cepCobranca").fill("92010-000");
  await expect(page.locator("#enderecoCobranca")).toHaveValue("Rua ViaCEP");
  await page.locator("#numeroEnderecoCobranca").fill("100");
  await page.locator("#paisCobranca").selectOption("BR");
  await page.getByRole("button", { name: "Avançar" }).click();

  await page.locator("#turmas").selectOption("TURMA-SEM-INFO");
  await expect(page.getByText("Disponibilidade sob consulta")).toHaveCount(0);
  await expect(page.locator("#turma-availability-helper")).toHaveCount(0);
});

test("Enviado corporativo não exibe Disponibilidade sob consulta quando turma não informa vagas", async ({ page }) => {
  await mockApis(page);
  await page.unroute("**/api/turmas**");
  await page.route("**/api/turmas**", (route) =>
    route.fulfill({ json: { data: [{ id: "TURMA-SEM-INFO", name: "Turma Corporativo" }] } })
  );
  await page.route("**/api/validate-token*", (route) =>
    route.fulfill({ json: { data: true } })
  );

  await page.goto("/");
  await page.getByRole("radio", { name: "Via Token", exact: true }).check();
  await page.getByRole("radio", { name: "Enviado corporativo", exact: true }).check();
  await page.locator("#token").fill("FULLGAUGE-6EY380IL10CCP3ZANSZZ");
  await page.getByRole("button", { name: "Avançar" }).click();

  await page.locator("#cpf").fill("956.863.230-11");
  await page.locator("#fullName").fill("Corporativo Teste");
  await page.locator("#segmento").selectOption("Refrigeração");
  await page.locator("#atuacao").selectOption("Industrial");
  await page.locator("#telefone").fill("(51) 98888-7777");
  await page.locator("#email").fill("corp@example.com");
  await page.locator("#cepCobranca").fill("92010-000");
  await expect(page.locator("#enderecoCobranca")).toHaveValue("Rua ViaCEP");
  await page.locator("#numeroEnderecoCobranca").fill("100");
  await page.locator("#paisCobranca").selectOption("BR");
  await page.getByRole("button", { name: "Avançar" }).click();

  await page.locator("#turmas").selectOption("TURMA-SEM-INFO");
  await expect(page.getByText("Disponibilidade sob consulta")).toHaveCount(0);
  await expect(page.locator("#turma-availability-helper")).toHaveCount(0);
});

test("Indicação parceiro com token em turma lotada exibe lista de espera como PF e envia listaEspera", async ({ page }) => {
  let registerPayload;
  await mockApis(page);
  await page.route("**/api/validate-token*", (route) =>
    route.fulfill({
      json: {
        data: true,
        turma: { id: "TURMA-0002", name: "Turma sem vagas" }
      }
    })
  );
  await page.route("**/api/register", async (route) => {
    registerPayload = route.request().postDataJSON();
    await route.fulfill({ json: { success: true } });
  });

  await page.goto("/");
  await page.getByRole("radio", { name: "Via Token", exact: true }).check();
  await page.getByRole("radio", { name: "Indicação parceiro", exact: true }).check();
  await page.locator("#token").fill("FULLGAUGE-6EY380IL10CCP3ZANSZZ");
  await page.getByRole("button", { name: "Avançar" }).click();

  await page.locator("#cpf").fill("956.863.230-11");
  await page.locator("#fullName").fill("Parceiro Lista Espera");
  await page.locator("#segmento").selectOption("Refrigeração");
  await page.locator("#atuacao").selectOption("Industrial");
  await page.locator("#telefone").fill("(51) 98888-7777");
  await page.locator("#email").fill("parceiro.espera@example.com");
  await page.locator("#cepCobranca").fill("92010-000");
  await expect(page.locator("#enderecoCobranca")).toHaveValue("Rua ViaCEP");
  await page.locator("#numeroEnderecoCobranca").fill("100");
  await page.locator("#paisCobranca").selectOption("BR");
  await page.getByRole("button", { name: "Avançar" }).click();

  await expect(page.locator("#turmas")).toBeDisabled();
  await expect(page.locator("#turma-availability-helper")).toHaveText("0 vagas disponíveis");
  await expect(page.locator("#waiting-list-card")).toBeVisible();
  await expect(page.getByText("Você será incluído na lista de espera e não precisará realizar pagamento.")).toBeVisible();

  await page.getByRole("button", { name: "Avançar" }).click();
  await expect(page.locator("#statusMessage")).toContainText("Escolha a lista de espera para continuar com uma turma sem vagas.");

  await page.getByLabel(/Esta turma está sem vagas/).check();
  await page.getByRole("button", { name: "Avançar" }).click();

  const termsLink = page.getByRole("link", { name: /Leia os Termos de Uso|Baixar Termos de Uso/ });
  await termsLink.click({ noWaitAfter: true }).catch(() => {});
  for (const checkbox of await page.getByRole("checkbox").all()) {
    await checkbox.check();
  }
  await page.getByRole("button", { name: "Enviar cadastro" }).click();

  await expect(page.getByText("Etapa 5 de 5")).toBeVisible();
  await expect(page.locator("#stepTitle")).toHaveText("Conclusão");
  await expect(page.locator("#directCompletionCard").getByRole("heading", { name: "Solicitação enviada com sucesso!" })).toBeVisible();
  await expect(page.locator("#statusMessage")).toBeEmpty();
  expect(registerPayload.relacao).toBe("PARCEIRO");
  expect(registerPayload.listaEspera).toBe(true);
  expect(registerPayload.turmas).toBe("TURMA-0002");
});

test("combo de países inclui todos os países e possui campo autocomplete sincronizado", async ({ page }) => {
  await mockApis(page);
  await page.goto("/");
  await selectRegistrationType(page, "Pessoa Jurídica");
  await page.getByLabel("Estrangeiro").check();

  const optionCount = await page.locator("#paisCobranca option").count();
  expect(optionCount).toBeGreaterThan(240);

  const searchInput = page.locator("#paisCobrancaSearch");
  await searchInput.fill("suica");
  await expect(page.locator("#paisCobrancaDropdown")).toBeVisible();
  await page.locator("#paisCobrancaDropdown .country-autocomplete-option", { hasText: "Suíça" }).dispatchEvent("mousedown");

  await expect(page.locator("#paisCobranca")).toHaveValue("CH");
  await expect(searchInput).toHaveValue("Suíça");
  await expect(page.locator("#telefoneDdi")).toHaveValue("+41");
});

test("modo mobile mantém banner recolhido, sem overflow horizontal até Etapa 5 e inputs >= 16px", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await mockApis(page);
  await page.goto("/");

  await expect(page.locator("#brandDetailsToggle")).toBeVisible();
  await expect(page.locator("#brandDetailsContent")).toBeHidden();
  const wizardTopY = await page.locator(".wizard-panel").evaluate((el) => el.getBoundingClientRect().top);
  expect(wizardTopY).toBeLessThan(340);

  await page.locator("#brandDetailsToggle").click();
  await expect(page.locator("#brandDetailsContent")).toBeVisible();
  await page.locator("#brandDetailsToggle").click();
  await expect(page.locator("#brandDetailsContent")).toBeHidden();

  await page.locator('.lang-btn[data-lang="en"]').click();
  await expect(page.locator("#stepCounter")).toHaveText("Step 1 of 5");
  await page.locator('.lang-btn[data-lang="pt"]').click();

  await selectRegistrationType(page, "Pessoa Jurídica");
  const cpfFontSize = await page.locator("#cpf").evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
  expect(cpfFontSize).toBeGreaterThanOrEqual(16);

  await fillCommonRegistration(page, { legalEntity: true, city: "Canoas" });
  await completeCourseAndTerms(page, { legalEntity: true });
  await expect(page.locator("#paymentTaxes table")).toBeVisible();

  const overflow = await page.evaluate(() => ({
    docScrollW: document.documentElement.scrollWidth,
    innerW: window.innerWidth,
    wizardRight: Math.round(document.querySelector(".wizard-panel").getBoundingClientRect().right)
  }));
  expect(overflow.docScrollW).toBeLessThanOrEqual(overflow.innerW);
  expect(overflow.wizardRight).toBeLessThanOrEqual(overflow.innerW + 1);
});
