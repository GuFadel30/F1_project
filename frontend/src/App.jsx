import { Routes, Route } from "react-router-dom";
import Layout from "./components/Layout";
import { ProtectedRoute } from "./components/ProtectedRoute";
import Dashboard from "./pages/Dashboard";
import Drivers from "./pages/Drivers";
import DriverDetail from "./pages/DriverDetail";
import Teams from "./pages/Teams";
import Favorites from "./pages/Favorites";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Admin from "./pages/Admin";
import Races from "./pages/Races";
import Standings from "./pages/Standings";

export default function App() {
  return <Routes>
    <Route element={<Layout />}>
      <Route index element={<Dashboard />} />
      <Route path="drivers" element={<Drivers />} />
      <Route path="drivers/:id" element={<DriverDetail />} />
      <Route path="teams" element={<Teams />} />
      <Route path="login" element={<Login />} />
      <Route path="register" element={<Register />} />
      <Route element={<ProtectedRoute />}>
        <Route path="favorites" element={<Favorites />} />
      </Route>
      <Route element={<ProtectedRoute adminOnly />}>
        <Route path="admin" element={<Admin />} />
      </Route>
      <Route path="races" element={<Races />} />
      <Route path="standings" element={<Standings />} />
      <Route path="*" element={<div className="empty-state"><h1>Página não encontrada</h1></div>} />
    </Route>
  </Routes>;
}
