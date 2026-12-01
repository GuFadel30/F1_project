import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { prisma } from "../config/database.js";
import { HttpError } from "../utils/httpError.js";

export async function register({ name, email, password }) {
  const normalizedEmail = email.trim().toLowerCase();
  if (await prisma.user.findUnique({ where: { email: normalizedEmail } })) {
    throw new HttpError(409, "Este e-mail já está cadastrado");
  }
  const user = await prisma.user.create({
    data: { name: name.trim(), email: normalizedEmail, password: await bcrypt.hash(password, 12) }
  });
  return issueSession(user);
}

export async function login({ email, password }) {
  const user = await prisma.user.findUnique({ where: { email: email.trim().toLowerCase() } });
  if (!user || !(await bcrypt.compare(password, user.password))) {
    throw new HttpError(401, "E-mail ou senha inválidos");
  }
  return issueSession(user);
}

export async function getMe(id) {
  return prisma.user.findUnique({
    where: { id },
    select: { id: true, name: true, email: true, role: true, createdAt: true }
  });
}

function issueSession(user) {
  const token = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d"
  });
  return { token, user: { id: user.id, name: user.name, email: user.email, role: user.role } };
}
