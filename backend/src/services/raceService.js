import { prisma } from "../config/database.js";
import { HttpError } from "../utils/httpError.js";

export async function listRaces(year) {
  return prisma.race.findMany({
    where: year ? { year: Number(year) } : undefined,
    orderBy: [{ year: "desc" }, { round: "asc" }]
  });
}

export async function getRace(id) {
  const race = await prisma.race.findUnique({ where: { id: Number(id) } });
  if (!race) throw new HttpError(404, "Corrida não encontrada");
  return race;
}

export async function getPrediction(userId, raceId) {
  await getRace(raceId);
  return prisma.racePrediction.findUnique({ where: { userId_raceId: { userId, raceId: Number(raceId) } } });
}

export async function savePrediction(userId, raceId, { positions, fastestDriverId }) {
  await getRace(raceId);
  if (!Array.isArray(positions) || positions.length === 0) throw new HttpError(400, "Informe a classificação da corrida");
  const uniquePositions = new Set(positions.map(Number));
  if (uniquePositions.size !== positions.length) throw new HttpError(400, "Cada piloto deve aparecer apenas uma vez");

  const ids = positions.map(Number);
  const available = await prisma.driver.findMany({ where: { id: { in: ids } }, select: { id: true } });
  if (available.length !== ids.length) throw new HttpError(400, "A classificação contém pilotos inválidos");
  if (fastestDriverId && !ids.includes(Number(fastestDriverId))) throw new HttpError(400, "A volta mais rápida deve ser de um piloto da classificação");

  return prisma.racePrediction.upsert({
    where: { userId_raceId: { userId, raceId: Number(raceId) } },
    update: { positions: ids, fastestDriverId: fastestDriverId ? Number(fastestDriverId) : null },
    create: { userId, raceId: Number(raceId), positions: ids, fastestDriverId: fastestDriverId ? Number(fastestDriverId) : null }
  });
}
