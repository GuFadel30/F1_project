import * as auth from "../services/authService.js";

export async function register(req, res, next) {
  try { res.status(201).json(await auth.register(req.body)); } catch (error) { next(error); }
}
export async function login(req, res, next) {
  try { res.json(await auth.login(req.body)); } catch (error) { next(error); }
}
export async function me(req, res, next) {
  try { res.json(await auth.getMe(req.user.id)); } catch (error) { next(error); }
}
