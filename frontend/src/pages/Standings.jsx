import { useEffect, useState } from "react";
import { Save, Trophy } from "lucide-react";
import api from "../api";
import { useAuth } from "../context/AuthContext";

export default function Standings() {
  const [year, setYear] = useState(2026);
  const [driverRows, setDriverRows] = useState([]);
  const [teamRows, setTeamRows] = useState([]);
  const [tab, setTab] = useState("drivers");
  const [message, setMessage] = useState("");
  const { user } = useAuth();

  const load = () => api.get(`/standings/${year}`).then(({ data }) => { setDriverRows(data.drivers); setTeamRows(data.teams); });
  useEffect(() => { load(); }, [year]);

  const save = async () => {
    if (!user) { setMessage("Faça login para alterar os pontos."); return; }
    try {
      await api.put(`/standings/${year}`, {
        driverPoints: driverRows.map((item) => ({ driverId: item.id, points: item.points })),
        teamPoints: teamRows.map((item) => ({ teamId: item.id, points: item.points }))
      });
      setMessage("Pontos atualizados e classificações recalculadas.");
      load();
    } catch (error) { setMessage(error.response?.data?.message || "Erro ao salvar pontos."); }
  };

  const changePoint = (kind, id, value) => {
    const points = Math.max(0, Number(value) || 0);
    if (kind === "drivers") setDriverRows((rows) => rows.map((row) => row.id === id ? { ...row, points } : row));
    else setTeamRows((rows) => rows.map((row) => row.id === id ? { ...row, points } : row));
  };

  const sortedDrivers = [...driverRows].sort((a, b) => b.points - a.points);
  const sortedTeams = [...teamRows].sort((a, b) => b.points - a.points);
  return <section className="page">
    <div className="page-heading"><div><span className="eyebrow">CAMPEONATO {year}</span><h1>Classificação</h1></div><div className="heading-actions"><select className="year-select" value={year} onChange={(event) => setYear(Number(event.target.value))}><option value={2026}>2026</option></select><button className="primary-button" onClick={save}><Save size={17}/> Salvar pontos</button></div></div>
    {message && <div className="notice">{message}</div>}
    <div className="admin-tabs"><button className={tab === "drivers" ? "active" : ""} onClick={() => setTab("drivers")}>Campeonato de pilotos</button><button className={tab === "teams" ? "active" : ""} onClick={() => setTab("teams")}>Campeonato de construtores</button></div>
    {tab === "drivers" ? <div className="standings-card"><div className="standings-head"><span>Posição</span><span>Piloto</span><span>Equipe</span><span>Pontos</span></div>{sortedDrivers.map((driver, index) => <div className="standings-row" key={driver.id}><b>{index + 1}</b><strong>{driver.name}</strong><span>{driver.team?.name}</span><input type="number" min="0" step="0.5" value={driver.points} onChange={(event) => changePoint("drivers", driver.id, event.target.value)}/></div>)}</div> : <div className="standings-card"><div className="standings-head team-head"><span>Posição</span><span>Equipe</span><span>Pontos</span></div>{sortedTeams.map((team, index) => <div className="standings-row team-row" key={team.id}><b><Trophy size={15}/> {index + 1}</b><strong>{team.name}</strong><input type="number" min="0" step="0.5" value={team.points} onChange={(event) => changePoint("teams", team.id, event.target.value)}/></div>)}</div>}
  </section>;
}
