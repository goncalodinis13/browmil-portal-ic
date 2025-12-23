import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import AppLayout from "./components/AppLayout.jsx";

import Menu from "./pages/Menu.jsx";
import MaxFinanciamento from "./pages/MaxFinanciamento.jsx";
import Impostos from "./pages/Impostos.jsx";
import MaisValias from "./pages/MaisValias.jsx";

export default function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route path="/" element={<Menu />} />
        <Route path="/max-financiamento" element={<MaxFinanciamento />} />
        <Route path="/impostos" element={<Impostos />} />
        <Route path="/mais-valias" element={<MaisValias />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
