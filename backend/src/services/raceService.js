import { prisma } from "../config/database.js";
import { HttpError } from "../utils/httpError.js";
import { pointsForPosition } from "./raceScoring.js";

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

export async function getRaceResult(raceId) {
  await getRace(raceId);
  return prisma.raceResult.findUnique({
    where: { raceId: Number(raceId) },
    include: { fastestDriver: true }
  });
}

export async function saveRaceResult(raceId, { positions, fastestDriverId }) {
  const race = await getRace(raceId);
  if (!Array.isArray(positions) || positions.length === 0) {
    throw new HttpError(400, "Informe a classificação final da corrida");
  }

  const ids = positions.map(Number);
  if (ids.some((id) => !Number.isInteger(id) || id <= 0) || new Set(ids).size !== ids.length) {
    throw new HttpError(400, "Cada piloto deve aparecer apenas uma vez");
  }

  const drivers = await prisma.driver.findMany({
    where: { id: { in: ids } },
    select: { id: true, teamId: true }
  });
  if (drivers.length !== ids.length) throw new HttpError(400, "A classificação contém pilotos inválidos");

  const fastestId = fastestDriverId ? Number(fastestDriverId) : null;
  if (fastestId && (!Number.isInteger(fastestId) || !ids.includes(fastestId))) {
    throw new HttpError(400, "A volta mais rápida deve ser de um piloto da classificação");
  }

  return prisma.$transaction(async (tx) => {
    const result = await tx.raceResult.upsert({
      where: { raceId: race.id },
      update: { positions: ids, fastestDriverId: fastestId },
      create: { raceId: race.id, positions: ids, fastestDriverId: fastestId }
    });

    const [seasonResults, seasonDrivers, seasonTeams] = await Promise.all([
      tx.raceResult.findMany({ where: { race: { year: race.year } }, select: { positions: true } }),
      tx.driver.findMany({ select: { id: true, teamId: true } }),
      tx.team.findMany({ select: { id: true } })
    ]);
    const teamByDriver = new Map(seasonDrivers.map((driver) => [driver.id, driver.teamId]));
    const driverPoints = new Map(seasonDrivers.map((driver) => [driver.id, 0]));
    const teamPoints = new Map(seasonTeams.map((team) => [team.id, 0]));

    for (const seasonResult of seasonResults) {
      seasonResult.positions.forEach((driverId, index) => {
        const points = pointsForPosition(index);
        driverPoints.set(driverId, (driverPoints.get(driverId) || 0) + points);
        const teamId = teamByDriver.get(driverId);
        if (teamId !== undefined) teamPoints.set(teamId, (teamPoints.get(teamId) || 0) + points);
      });
    }

    await Promise.all([
      ...[...driverPoints].map(([driverId, points]) => tx.driverStanding.upsert({
        where: { year_driverId: { year: race.year, driverId } },
        update: { points },
        create: { year: race.year, driverId, points }
      })),
      ...[...teamPoints].map(([teamId, points]) => tx.teamStanding.upsert({
        where: { year_teamId: { year: race.year, teamId } },
        update: { points },
        create: { year: race.year, teamId, points }
      }))
    ]);

    return result;
  });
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
