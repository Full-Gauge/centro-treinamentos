function findScenarioByType(simulation, type) {
  if (!type || !Array.isArray(simulation?.cenarios)) return null;
  return simulation.cenarios.find((item) => item?.tipo === type) || null;
}

function mergeScenario(primary, fallback) {
  if (!primary) return fallback || null;
  if (!fallback) return primary;
  return {
    ...fallback,
    ...primary,
    impostos: Array.isArray(primary.impostos)
      ? primary.impostos
      : (Array.isArray(fallback.impostos) ? fallback.impostos : [])
  };
}

function getFallbackScenarioType(body, simulation) {
  if (body.tipoPessoa === "PF") return "PF";
  const canoas = typeof simulation?.retencaoCanoasAplicavel === "boolean"
    ? simulation.retencaoCanoasAplicavel
    : (String(body.cidadeCobranca || "").trim().toUpperCase() === "CANOAS"
      && String(body.estadoCobranca || "").trim().toUpperCase() === "RS"
      && String(body.paisCobranca || "BR").trim().toUpperCase() === "BR");
  return canoas ? "PJ_CANOAS" : "PJ";
}

/**
 * Resolves the applicable tax scenario from the simulation response,
 * honoring cenarioAplicavel / cenarioSelecionado / retencaoCanoasAplicavel.
 */
export function resolveTaxScenario(body, simulation) {
  if (!["PF", "PJ"].includes(body?.tipoPessoa) || !simulation) return null;

  const selected = simulation.cenarioSelecionado
    && typeof simulation.cenarioSelecionado === "object"
    && !Array.isArray(simulation.cenarioSelecionado)
    ? simulation.cenarioSelecionado
    : null;
  const selectedType = typeof selected?.tipo === "string" ? selected.tipo.trim() : "";
  const applicableType = typeof simulation.cenarioAplicavel === "string" ? simulation.cenarioAplicavel.trim() : "";

  if (applicableType) {
    const fromList = findScenarioByType(simulation, applicableType);
    if (selected && (!selectedType || selectedType === applicableType)) {
      return mergeScenario({ ...selected, tipo: applicableType }, fromList);
    }
    return fromList;
  }

  if (selected && selectedType) {
    return mergeScenario({ ...selected, tipo: selectedType }, findScenarioByType(simulation, selectedType));
  }

  return findScenarioByType(simulation, getFallbackScenarioType(body, simulation));
}

export function getPaymentQuote(body, simulation) {
  if (!["PF", "PJ"].includes(body?.tipoPessoa) || simulation?.moeda !== "BRL") return null;
  const slots = body.tipoPessoa === "PJ" ? Number(body.vagasDesejadas) : 1;
  if (!Number.isSafeInteger(slots) || slots < 1 || !Number.isFinite(simulation.quantidade) || simulation.quantidade <= 0) return null;
  const scenario = resolveTaxScenario(body, simulation);
  if (!scenario || typeof scenario.tipo !== "string" || !Number.isFinite(scenario.liquidoAPagar) || scenario.liquidoAPagar <= 0) {
    return null;
  }
  const unitCents = Math.round(scenario.liquidoAPagar / simulation.quantidade * 100);
  const totalCents = unitCents * slots;
  if (!Number.isSafeInteger(totalCents) || totalCents <= 0) return null;
  return {
    scenarioType: scenario.tipo,
    scenario,
    amountPerSlot: unitCents / 100,
    totalAmount: totalCents / 100
  };
}
