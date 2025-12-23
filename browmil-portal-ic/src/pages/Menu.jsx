import React from "react";
import { useNavigate } from "react-router-dom";
import CardMenu from "../components/CardMenu.jsx";

export default function Menu() {
  const navigate = useNavigate();

  return (
    <div className="stack">
      <div className="pageHead">
        <h1 className="h1">Menu</h1>
        <p className="lead">
          Hub interno com ferramentas essenciais de Intermediação de Crédito Habitação.
        </p>
      </div>

      <div className="grid">
        <CardMenu
          icon="🏠"
          title="Valores Máximos de Financiamento"
          description="Capacidade estimada com base em rendimentos, taxa de esforço, LTV e prazo."
          badge="MVP"
          onClick={() => navigate("/max-financiamento")}
        />

        <CardMenu
          icon="🧾"
          title="Simulador de Impostos"
          description="IMT/IS e afins (a integrar no mesmo portal)."
          badge="A integrar"
          onClick={() => navigate("/impostos")}
        />

        <CardMenu
          icon="📈"
          title="Mais-Valias (simples)"
          description="Estimativa rápida e indicativa de mais-valias na venda de imóvel."
          badge="MVP"
          onClick={() => navigate("/mais-valias")}
        />
      </div>

      <div className="note">
        <strong>Fase 2:</strong> abrir a parceiros (ex.: consultores imobiliários) para simulações
        rápidas, com autenticação.
      </div>
    </div>
  );
}
