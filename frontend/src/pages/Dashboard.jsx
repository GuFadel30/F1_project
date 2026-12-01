import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Flag, Users, Heart, ArrowRight, Trophy } from "lucide-react";
import api from "../api";
import { useAuth } from "../context/AuthContext";

export default function Dashboard() {
  const [drivers, setDrivers] = useState([]); const [teams, setTeams] = useState([]); const [favorites, setFavorites] = useState([]);
  const { user } = useAuth();
  useEffect(() => { Promise.all([api.get("/drivers"), api.get("/teams"), user ? api.get("/favorites") : Promise.resolve({ data: [] })]).then(([d,t,f]) => { setDrivers(d.data); setTeams(t.data); setFavorites(f.data); }).catch(console.error); }, [user]);
  return <>
    <section className="hero"><div><span className="eyebrow">CENTRAL DA FÓRMULA 1</span><h1>Velocidade, dados<br/><em>e paixão.</em></h1><p>Tudo sobre pilotos e equipes em uma experiência criada para fãs.</p><div className="hero-actions"><Link className="primary-button" to="/drivers">Explorar pilotos <ArrowRight size={18}/></Link><Link className="secondary-button" to="/teams">Ver equipes</Link></div></div><div className="hero-mark"><span>F1</span><small>HUB</small></div></section>
    <section className="stats">
      <article><Users/><div><strong>{drivers.length}</strong><span>Pilotos cadastrados</span></div></article>
      <article><Flag/><div><strong>{teams.length}</strong><span>Equipes cadastradas</span></div></article>
      <article><Heart/><div><strong>{favorites.length}</strong><span>Meus favoritos</span></div></article>
    </section>
    <section className="section"><div className="section-heading"><div><span className="eyebrow">GRID EM DESTAQUE</span><h2>Pilotos</h2></div><Link to="/drivers">Ver todos <ArrowRight size={16}/></Link></div><div className="card-grid">{drivers.slice(0,4).map(d => <DriverCard key={d.id} driver={d}/>)}</div></section>
    <section className="section"><div className="section-heading"><div><span className="eyebrow">CONSTRUCTORS</span><h2>Equipes</h2></div><Link to="/teams">Ver todas <ArrowRight size={16}/></Link></div><div className="team-grid">{teams.map(t => <Link className="team-card" to="/teams" key={t.id}><Trophy/><div><h3>{t.name}</h3><span>{t.country} • {t.drivers?.length || 0} pilotos</span></div></Link>)}</div></section>
  </>;
}

export function DriverCard({ driver, action }) {
  return <article className="driver-card"><div className="number">{String(driver.number).padStart(2,"0")}</div><div className="avatar"><span>{driver.name.split(" ").map(n => n[0]).slice(0,2).join("")}</span></div><div className="driver-info"><span>{driver.team?.name}</span><h3>{driver.name}</h3><p>{driver.nationality}</p></div><div className="card-actions"><Link className="detail-link" to={`/drivers/${driver.id}`}>Detalhes</Link>{action}</div></article>;
}
