import assert from "node:assert/strict";
import test from "node:test";
import {
  fetchTurmasFromPowerAutomate,
  isPendingPowerAutomateResponse,
  isTurmasPayload,
  unwrapTurmasPayload
} from "../../worker/workers-turmas.js";

test("reconhece a resposta final de turmas", () => {
  assert.equal(isTurmasPayload({ data: [{ id: "TURMA-001" }] }), true);
  assert.equal(isTurmasPayload({ properties: { response: { status: "Waiting" } } }), false);
});

test("reconhece resposta assíncrona pendente do Power Automate", () => {
  assert.equal(
    isPendingPowerAutomateResponse({ properties: { response: { status: "Waiting" } } }, 200),
    true
  );
  assert.equal(isPendingPowerAutomateResponse({}, 202), true);
  assert.equal(isPendingPowerAutomateResponse({ data: [] }, 200), false);
});

test("desembrulha turmas retornadas dentro do body do Power Automate", () => {
  assert.deepEqual(
    unwrapTurmasPayload({ properties: { response: { body: JSON.stringify({ data: [{ id: "TURMA-001" }] }) } } }),
    { data: [{ id: "TURMA-001" }] }
  );
  assert.deepEqual(
    unwrapTurmasPayload([{ id: "TURMA-002" }]),
    { data: [{ id: "TURMA-002" }] }
  );
  assert.deepEqual(
    unwrapTurmasPayload({ body: { value: [{ id: "TURMA-003" }] } }),
    { data: [{ id: "TURMA-003" }] }
  );
});

test("fetchTurmasFromPowerAutomate preserva upstreamStatus quando o Power Automate retorna erro HTTP", async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => new Response(JSON.stringify({ error: "BadGateway" }), { status: 502 });
  try {
    await assert.rejects(
      () => fetchTurmasFromPowerAutomate("https://powerautomate.test/turmas"),
      (err) => err.upstreamStatus === 502 && /HTTP 502/.test(err.message)
    );
  } finally {
    globalThis.fetch = originalFetch;
  }
});
