import { useEffect, useState } from "react";
import { ArrowUp, ArrowDown, Zap, Save } from "lucide-react";
import api from "../api";
import { useAuth } from "../context/AuthContext";

export default function Races() {
  const [year, setYear] = useState(2026);
  const [races, setRaces] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [selected, setSelected] = useState(null);
  const [order, setOrder] = useState([]);
  const [fastestId, setFastestId] = useState(null);
  const [hasOfficialResult, setHasOfficialResult] = useState(false);
  const [message, setMessage] = useState("");
  const { user } = useAuth();
  const isAdmin = user?.role === "ADMIN";

  useEffect(() => { api.get("/races", { params: { year } }).then(({ data }) => { setRaces(data); setSelected(data[0] || null); }); api.get("/drivers").then(({ data }) => { setDrivers(data); setOrder(data.map((driver) => driver.id)); }); }, [year]);

  useEffect(() => {
    if (!selected) return;
    let cancelled = false;
    setMessage("");
    setHasOfficialResult(false);

    const loadOrder = async () => {
      let data = null;
      if (isAdmin) {
        try {
          const response = await api.get(`/races/${selected.id}/result`);
          data = response.data;
          if (!cancelled) setHasOfficialResult(Boolean(data));
        } catch { /* Continue with the administrator's saved prediction as a starting point. */ }
      }

      if (!data && user) {
        try {
          data = (await api.get(`/races/${selected.id}/prediction`)).data;
        } catch { /* The default order below is used if no prediction is available. */ }
      }

      if (cancelled) return;
      setOrder(data?.positions?.length ? data.positions : drivers.map((driver) => driver.id));
      setFastestId(data?.fastestDriverId || null);
    };

    loadOrder();
    return () => { cancelled = true; };
  }, [selected, user, isAdmin, drivers]);

  const move = (index, direction) => {
    const nextIndex = index + direction;
    if (nextIndex < 0 || nextIndex >= order.length) return;
    const next = [...order];
    [next[index], next[nextIndex]] = [next[nextIndex], next[index]];
    setOrder(next);
  };

  const save = async () => {
    if (!user) { setMessage("Faça login para salvar sua classificação."); return; }
    try {
      if (isAdmin) {
        await api.put(`/races/${selected.id}/result`, { positions: order, fastestDriverId: fastestId });
        setHasOfficialResult(true);
        setMessage("Resultado oficial publicado! A pontuação de pilotos e construtores foi recalculada.");
      } else {
        await api.put(`/races/${selected.id}/prediction`, { positions: order, fastestDriverId: fastestId });
        setMessage("Previsão da corrida salva com sucesso!");
      }
    } catch (error) { setMessage(error.response?.data?.message || "Erro ao salvar previsão."); }
  };

  const driverById = (id) => drivers.find((driver) => driver.id === id);
  return <section className="page">
    <div className="page-heading"><div><span className="eyebrow">CALENDÁRIO {year}</span><h1>Corridas</h1></div><select className="year-select" value={year} onChange={(event) => setYear(Number(event.target.value))}><option value={2026}>2026</option></select></div>
    <div className="race-layout">
      <aside className="race-calendar"><h2>Pistas</h2>{races.map((race) => <button key={race.id} className={selected?.id === race.id ? "race-button active" : "race-button"} onClick={() => setSelected(race)}><b>{String(race.round).padStart(2, "0")}</b><span><strong>{race.name}</strong><small>{race.circuit} • {race.country}</small></span></button>)}</aside>
      <div className="race-prediction">{selected ? <><div className="race-title"><div><span className="eyebrow">ETAPA {selected.round}{hasOfficialResult ? " • RESULTADO OFICIAL" : ""}</span><h2>{selected.name}</h2><p>{selected.circuit} • {selected.country}</p></div><button className="primary-button" onClick={save}><Save size={17}/> {isAdmin ? "Publicar resultado oficial" : "Salvar previsão"}</button></div>{message && <div className="notice">{message}</div>}<div className="prediction-grid">{order.map((driverId, index) => { const driver = driverById(driverId); if (!driver) return null; return <div className="prediction-row" key={driverId}><b className="position">{String(index + 1).padStart(2, "0")}</b><span className="prediction-driver"><strong>{driver.name}</strong><small>{driver.team?.name}</small></span><div className="prediction-actions"><button onClick={() => move(index, -1)} disabled={index === 0} title="Subir"><ArrowUp/></button><button onClick={() => move(index, 1)} disabled={index === order.length - 1} title="Descer"><ArrowDown/></button><button className={fastestId === driverId ? "fastest active" : "fastest"} onClick={() => setFastestId(fastestId === driverId ? null : driverId)} title="Volta mais rápida"><Zap fill={fastestId === driverId ? "currentColor" : "none"}/> Volta rápida</button></div></div>; })}</div></> : <div className="empty-state">Nenhuma corrida cadastrada para este ano.</div>}</div>
    </div>
  </section>;
}
