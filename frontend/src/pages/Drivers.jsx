import { useEffect, useState } from "react";
import { Heart, Search } from "lucide-react";
import api from "../api";
import { useAuth } from "../context/AuthContext";
import { DriverCard } from "./Dashboard";

export default function Drivers() {
  const [drivers,setDrivers]=useState([]); const [teams,setTeams]=useState([]); const [search,setSearch]=useState(""); const [teamId,setTeamId]=useState(""); const [favorites,setFavorites]=useState([]); const [loading,setLoading]=useState(true); const [message,setMessage]=useState(""); const {user}=useAuth();
  const load=async()=>{setLoading(true);try{const [d,t]=await Promise.all([api.get("/drivers",{params:{search,teamId}}),api.get("/teams")]);setDrivers(d.data);setTeams(t.data);if(user){const f=await api.get("/favorites");setFavorites(f.data.map(x=>x.id));}}catch(e){setMessage(e.response?.data?.message||"Erro ao carregar pilotos");}finally{setLoading(false)}};
  useEffect(()=>{load()},[search,teamId,user]);
  const toggle=async(d)=>{if(!user){setMessage("Faça login para adicionar favoritos");return}const isFavorite=favorites.includes(d.id);try{await api[isFavorite?"delete":"post"](`/favorites/${d.id}`);setFavorites(v=>isFavorite?v.filter(id=>id!==d.id):[...v,d.id]);setMessage(isFavorite?"Removido dos favoritos":"Adicionado aos favoritos")}catch(e){setMessage(e.response?.data?.message||"Erro ao atualizar favorito")}};
  return <section className="page"><div className="page-heading"><div><span className="eyebrow">GRID</span><h1>Pilotos</h1></div></div><div className="filters"><label className="search"><Search/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Pesquisar piloto..."/></label><select value={teamId} onChange={e=>setTeamId(e.target.value)}><option value="">Todas as equipes</option>{teams.map(t=><option key={t.id} value={t.id}>{t.name}</option>)}</select></div>{message&&<div className="notice">{message}</div>} {loading?<div className="loading">Carregando pilotos...</div>:drivers.length?<div className="card-grid">{drivers.map(d=><DriverCard key={d.id} driver={d} action={<button className={`heart-button ${favorites.includes(d.id)?"selected":""}`} onClick={()=>toggle(d)} aria-label="Favoritar"><Heart fill={favorites.includes(d.id)?"currentColor":"none"}/></button>}/>)}</div>:<div className="empty-state">Nenhum piloto encontrado.</div>}</section>;
}
