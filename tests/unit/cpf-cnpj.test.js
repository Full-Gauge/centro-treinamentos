import test from "node:test";
import assert from "node:assert/strict";
import worker from "../../src/index.js";

const env = {
  URL_VALIDATE_CPF_CNPJ: "https://flow.test/validar_cpf_cnpj?sig=secret",
  API_KEY: "test-api-key"
};

function makeRequest(body, method = "POST") {
  return new Request("https://app.test/api/validate-cpf-cnpj", {
    method,
    headers: { "Content-Type": "application/json" },
    ...(method === "POST" && body !== undefined
      ? { body: typeof body === "string" ? body : JSON.stringify(body) }
      : {})
  });
}

test("validate-cpf-cnpj envia cpf_cnpj como string com x-api-key e normaliza cadastro existente", async (t) => {
  let captured;
  t.mock.method(globalThis, "fetch", async (url, options) => {
    captured = { url, options };
    return Response.json({
      sucess: true,
      exists: true,
      nome: "Maria Silva",
      razaoSocial: "Empresa Exemplo Ltda",
      email: "maria@exemplo.com",
      telefone: "51999998888",
      cep: "92010000",
      endereco: "Rua dos Testes",
      numero: "123",
      complemento: "Sala 4",
      bairro: "Centro",
      cidade: "Canoas",
      estado: "RS",
      pais: "BR"
    });
  });

  const response = await worker.fetch(makeRequest({ cpf_cnpj: "01829805029" }), env);
  assert.equal(response.status, 200);
  assert.equal(response.headers.get("Cache-Control"), "no-store");

  assert.equal(captured.url, env.URL_VALIDATE_CPF_CNPJ);
  assert.equal(captured.options.method, "POST");
  const headers = new Headers(captured.options.headers);
  assert.equal(headers.get("Content-Type"), "application/json");
  assert.equal(headers.get("x-api-key"), "test-api-key");

  const sentBody = JSON.parse(captured.options.body);
  assert.equal(typeof sentBody.cpf_cnpj, "string");
  assert.equal(sentBody.cpf_cnpj, "01829805029");

  assert.deepEqual(await response.json(), {
    sucess: true,
    exists: true,
    nome: "Maria Silva",
    razaoSocial: "Empresa Exemplo Ltda",
    email: "maria@exemplo.com",
    telefone: "51999998888",
    cep: "92010000",
    endereco: "Rua dos Testes",
    numero: "123",
    complemento: "Sala 4",
    bairro: "Centro",
    cidade: "Canoas",
    estado: "RS",
    pais: "BR"
  });
});

test("validate-cpf-cnpj converte entrada numérica para string e limpa campos quando exists=false", async (t) => {
  let sentBody;
  t.mock.method(globalThis, "fetch", async (_url, options) => {
    sentBody = JSON.parse(options.body);
    return Response.json({
      sucess: true,
      exists: false,
      nome: "Ignorado",
      email: "ignorado@exemplo.com"
    });
  });

  const response = await worker.fetch(makeRequest({ cpf_cnpj: 1829805029 }), env);
  assert.equal(response.status, 200);
  assert.equal(typeof sentBody.cpf_cnpj, "string");
  assert.equal(sentBody.cpf_cnpj, "1829805029");
  assert.deepEqual(await response.json(), {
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
  });
});

test("validate-cpf-cnpj valida método, payload e configuração antes de chamar o fluxo", async (t) => {
  t.mock.method(globalThis, "fetch", () => assert.fail("não deve chamar upstream"));

  assert.equal((await worker.fetch(makeRequest(undefined, "GET"), env)).status, 405);
  assert.equal((await worker.fetch(makeRequest("not-json"), env)).status, 400);
  assert.equal((await worker.fetch(makeRequest({ cpf_cnpj: "   " }), env)).status, 400);
  assert.equal((await worker.fetch(makeRequest({ cpf_cnpj: "a".repeat(33) }), env)).status, 400);
  assert.equal((await worker.fetch(makeRequest({ cpf_cnpj: "01829805029" }), { API_KEY: "k" })).status, 500);
  assert.equal((await worker.fetch(makeRequest({ cpf_cnpj: "01829805029" }), { URL_VALIDATE_CPF_CNPJ: env.URL_VALIDATE_CPF_CNPJ })).status, 500);
});

test("validate-cpf-cnpj trata falha HTTP, JSON inválido e erro de rede sem expor URL ou chave", async (t) => {
  for (const upstream of [
    () => new Response("secret upstream error", { status: 401 }),
    () => new Response("not json"),
    () => Response.json([]),
    () => { throw new Error("https://flow.test/validar_cpf_cnpj?sig=secret"); }
  ]) {
    const mock = t.mock.method(globalThis, "fetch", upstream);
    const response = await worker.fetch(makeRequest({ cpf_cnpj: "01829805029" }), env);
    assert.equal(response.status, 502);
    const body = await response.json();
    assert.match(body.code, /^cpf_cnpj_(upstream_http|invalid_json|invalid_response|fetch_failed)$/);
    assert.doesNotMatch(JSON.stringify(body), /sig=secret|test-api-key|upstream error/);
    mock.mock.restore();
  }
});
