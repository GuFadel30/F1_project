import { prisma } from "../config/database.js";
import { HttpError } from "../utils/httpError.js";

export async function listDrivers({ search, teamId }) {
  return prisma.driver.findMany({
    where: {
      ...(search ? { name: { contains: search } } : {}),
      ...(teamId ? { teamId: Number(teamId) } : {})
    },
    include: { team: true },
    orderBy: { name: "asc" }
  });
}

export async function getDriver(id) {
  const driver = await prisma.driver.findUnique({ where: { id: Number(id) }, include: { team: true } });
  if (!driver) throw new HttpError(404, "Piloto não encontrado");
  return driver;
}

export async function createDriver(data) {
  await ensureTeam(data.teamId);
  return prisma.driver.create({ data: normalizeDriver(data), include: { team: true } });
}

export async function updateDriver(id, data) {
  await getDriver(id);
  await ensureTeam(data.teamId);
  return prisma.driver.update({ where: { id: Number(id) }, data: normalizeDriver(data), include: { team: true } });
}

export async function deleteDriver(id) {
  await getDriver(id);
  return prisma.driver.delete({ where: { id: Number(id) } });
}

async function ensureTeam(teamId) {
  if (!await prisma.team.findUnique({ where: { id: Number(teamId) } })) {
    throw new HttpError(400, "Equipe informada não existe");
  }
}

function normalizeDriver(data) {
  return {
    name: data.name.trim(), number: Number(data.number), nationality: data.nationality.trim(),
    birthDate: data.birthDate ? new Date(`${data.birthDate}T00:00:00.000Z`) : null,
    teamId: Number(data.teamId)
  };
}
