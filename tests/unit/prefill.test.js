import test from "node:test";
import assert from "node:assert/strict";
import { handlePrefillLinkCreateRequest, handlePrefillReadRequest } from "../../worker/worker-prefill.js";

function createKvMock() {
  const store = new Map();
  return {
    async put(key, value) {
      store.set(key, value);
    },
    async get(key) {
      return store.get(key) ?? null;
    }
  };
}

test("prefill-link exige autenticacao e gera link curto no KV recuperavel por /api/prefill", async () => {
  const env = {
    API_KEY: "pa-secret-key",
    URL_SHORTENER_KV: createKvMock()
  };

  const unauthorized = await handlePrefillLinkCreateRequest(
    new Request("https://app.test/api/prefill-link", {
      method: "POST",
      body: JSON.stringify({ fullName: "Teste" })
    }),
    env
  );
  assert.equal(unauthorized.status, 401);

  const created = await handlePrefillLinkCreateRequest(
    new Request("https://app.test/api/prefill-link", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-api-key": "pa-secret-key" },
      body: JSON.stringify({
        step: 4,
        lang: "pt",
        tipoPessoa: "PJ",
        razaoSocial: "Empresa Exemplo Ltda",
        fullName: "Maria Silva",
        cnpj: "04.252.011/0001-10",
        telefone: "(51) 98888-7777",
        email: "maria@exemplo.com",
        cidadeCobranca: "Canoas",
        estadoCobranca: "RS",
        paisCobranca: "BR",
        cepCobranca: "92010-000",
        enderecoCobranca: "Rua dos Testes",
        numeroEnderecoCobranca: "100",
        bairroCobranca: "Centro",
        turmas: "TURMA-001",
        vagasDesejadas: "2",
        ignoredField: "should-not-persist"
      })
    }),
    env
  );

  assert.equal(created.status, 200);
  const createdBody = await created.json();
  assert.equal(createdBody.success, true);
  assert.equal(createdBody.step, 4);
  assert.match(createdBody.url, /^https:\/\/app\.test\/\?prefill=[a-f0-9]{12}$/);

  const read = await handlePrefillReadRequest(
    new Request(`https://app.test/api/prefill?code=${createdBody.code}`),
    env
  );
  assert.equal(read.status, 200);
  const readBody = await read.json();
  assert.equal(readBody.step, 4);
  assert.equal(readBody.data.cpf, "04.252.011/0001-10");
  assert.equal(readBody.data.relacao, "GERAL");
  assert.equal(readBody.data.ignoredField, undefined);

  const missing = await handlePrefillReadRequest(
    new Request("https://app.test/api/prefill?code=naoexiste123"),
    env
  );
  assert.equal(missing.status, 404);
});
