export function validateInputs({ propertyValue, loanAmount }) {
  const ws = [];

  if (!Number.isFinite(propertyValue) || propertyValue <= 0) {
    ws.push({
      id: "property-invalid",
      title: "Preço do imóvel inválido.",
      detail: "Indica um valor numérico > 0."
    });
  }

  if (!Number.isFinite(loanAmount) || loanAmount < 0) {
    ws.push({
      id: "loan-invalid",
      title: "Financiamento inválido.",
      detail: "Indica um valor numérico ≥ 0."
    });
  }

  if (Number.isFinite(propertyValue) && Number.isFinite(loanAmount) && loanAmount > propertyValue) {
    ws.push({
      id: "loan-over-price",
      title: "Financiamento superior ao preço do imóvel.",
      detail: "Regra de validação: financiamento não deve exceder o preço."
    });
  }

  return ws;
}
