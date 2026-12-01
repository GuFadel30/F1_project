import * as service from "../services/favoriteService.js";
export const list = async (req, res, next) => { try { res.json(await service.listFavorites(req.user.id)); } catch (e) { next(e); } };
export const add = async (req, res, next) => { try { res.status(201).json(await service.addFavorite(req.user.id, req.params.driverId)); } catch (e) { next(e); } };
export const remove = async (req, res, next) => { try { res.json(await service.removeFavorite(req.user.id, req.params.driverId)); } catch (e) { next(e); } };
