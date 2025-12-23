import React from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";

export default function AppLayout() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const isMenu = pathname === "/";

  return (
    <div className="app">
      <header className="topbar">
        <div className="topbar__left">
          <div className="brandMark" aria-hidden="true" />
          <div>
            <div className="brandTitle">Browmil • Portal IC</div>
            <div className="brandSubtitle">Hub interno de simuladores</div>
          </div>
        </div>

        {!isMenu && (
          <div className="topbar__right">
            <button className="btn btn--ghost" onClick={() => navigate("/")}>
              ← Voltar ao menu
            </button>
          </div>
        )}
      </header>

      <main className="container">
        <Outlet />
      </main>

      <footer className="footer">
        <span>© {new Date().getFullYear()} Browmil, LDA</span>
        <span className="footer__sep">•</span>
        <span className="muted">Uso interno</span>
      </footer>
    </div>
  );
}
