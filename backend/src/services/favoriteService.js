import { prisma } from "../config/database.js";
import { HttpError } from "../utils/httpError.js";

export async function listFavorites(userId) {
  const favorites = await prisma.favorite.findMany({
    where: { userId }, include: { driver: { include: { team: true } } }, orderBy: { createdAt: "desc" }
  });
  return favorites.map((favorite) => favorite.driver);
}

export async function addFavorite(userId, driverId) {
  const driver = await prisma.driver.findUnique({ where: { id: Number(driverId) } });
  if (!driver) throw new HttpError(404, "Piloto não encontrado");
  try {
    await prisma.favorite.create({ data: { userId, driverId: Number(driverId) } });
  } catch (error) {
    if (error.code === "P2002") throw new HttpError(409, "Este piloto já está nos seus favoritos");
    throw error;
  }
  return { message: "Piloto adicionado aos favoritos" };
}

export async function removeFavorite(userId, driverId) {
  const result = await prisma.favorite.deleteMany({ where: { userId, driverId: Number(driverId) } });
  if (!result.count) throw new HttpError(404, "Favorito não encontrado");
  return { message: "Piloto removido dos favoritos" };
}
