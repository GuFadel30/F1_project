import { prisma } from "../config/database.js";

export async function getStandings(year) {
  const numericYear = Number(year);
  const [drivers, teams, driverStandings, teamStandings] = await Promise.all([
    prisma.driver.findMany({ include: { team: true }, orderBy: { name: "asc" } }),
    prisma.team.findMany({ orderBy: { name: "asc" } }),
    prisma.driverStanding.findMany({ where: { year: numericYear }, include: { driver: { include: { team: true } } } }),
    prisma.teamStanding.findMany({ where: { year: numericYear }, include: { team: true } })
  ]);

  const pointsByDriver = new Map(driverStandings.map((item) => [item.driverId, item.points]));
  const pointsByTeam = new Map(teamStandings.map((item) => [item.teamId, item.points]));

  return {
    drivers: drivers.map((driver) => ({ ...driver, points: pointsByDriver.get(driver.id) || 0 }))
      .sort((a, b) => b.points - a.points || a.name.localeCompare(b.name, "pt-BR")),
    teams: teams.map((team) => ({ ...team, points: pointsByTeam.get(team.id) || 0 }))
      .sort((a, b) => b.points - a.points || a.name.localeCompare(b.name, "pt-BR"))
  };
}

export async function updateStandings(year, { driverPoints, teamPoints }) {
  const numericYear = Number(year);
  if (Array.isArray(driverPoints)) {
    for (const item of driverPoints) {
      await prisma.driverStanding.upsert({
        where: { year_driverId: { year: numericYear, driverId: Number(item.driverId) } },
        update: { points: Number(item.points) },
        create: { year: numericYear, driverId: Number(item.driverId), points: Number(item.points) }
      });
    }
  }
  if (Array.isArray(teamPoints)) {
    for (const item of teamPoints) {
      await prisma.teamStanding.upsert({
        where: { year_teamId: { year: numericYear, teamId: Number(item.teamId) } },
        update: { points: Number(item.points) },
        create: { year: numericYear, teamId: Number(item.teamId), points: Number(item.points) }
      });
    }
  }
  return getStandings(numericYear);
}
