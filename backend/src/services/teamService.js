import { prisma } from "../config/database.js";
import { HttpError } from "../utils/httpError.js";

export function listTeams() {
  return prisma.team.findMany({ include: { drivers: true }, orderBy: { name: "asc" } });
}

export async function getTeam(id) {
  const team = await prisma.team.findUnique({ where: { id: Number(id) }, include: { drivers: true } });
  if (!team) throw new HttpError(404, "Equipe não encontrada");
  return team;
}

export function createTeam(data) {
  return prisma.team.create({ data: normalizeTeam(data) });
}

export async function updateTeam(id, data) {
  await getTeam(id);
  return prisma.team.update({ where: { id: Number(id) }, data: normalizeTeam(data) });
}

export async function deleteTeam(id) {
  await getTeam(id);
  const count = await prisma.driver.count({ where: { teamId: Number(id) } });
  if (count) throw new HttpError(409, "Não é possível excluir uma equipe com pilotos cadastrados");
  return prisma.team.delete({ where: { id: Number(id) } });
}

function normalizeTeam(data) {
  return { name: data.name.trim(), country: data.country.trim(), foundationYear: data.foundationYear ? Number(data.foundationYear) : null };
}
