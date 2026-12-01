import { NavLink, Outlet } from "react-router-dom";
import { LogOut, ShieldCheck, Heart, Menu, X, Flag, Trophy } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useState } from "react";

export default function Layout() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const link = ({ isActive }) => `nav-link ${isActive ? "active" : ""}`;
  return <div className="app-shell">
    <header className="header"><NavLink to="/" className="brand"><span>F1</span> HUB</NavLink>
      <button className="menu-button" onClick={() => setOpen(!open)} aria-label="Menu">{open ? <X /> : <Menu />}</button>
      <nav className={open ? "nav open" : "nav"}>
        <NavLink to="/drivers" className={link} onClick={() => setOpen(false)}>Pilotos</NavLink>
        <NavLink to="/teams" className={link} onClick={() => setOpen(false)}>Equipes</NavLink>
        <NavLink to="/races" className={link} onClick={() => setOpen(false)}><Flag size={16}/> Corridas</NavLink>
        <NavLink to="/standings" className={link} onClick={() => setOpen(false)}><Trophy size={16}/> Classificação</NavLink>
        {user && <NavLink to="/favorites" className={link} onClick={() => setOpen(false)}><Heart size={16}/> Favoritos</NavLink>}
        {user?.role === "ADMIN" && <NavLink to="/admin" className={link} onClick={() => setOpen(false)}><ShieldCheck size={16}/> Admin</NavLink>}
        {user ? <button className="logout" onClick={() => { logout(); setOpen(false); }}><LogOut size={16}/> Sair</button> : <NavLink to="/login" className="login-button" onClick={() => setOpen(false)}>Entrar</NavLink>}
      </nav>
    </header>
    <main><Outlet /></main>
    <footer><strong>F1 HUB</strong><span>Dados iniciais editáveis</span></footer>
  </div>;
}
