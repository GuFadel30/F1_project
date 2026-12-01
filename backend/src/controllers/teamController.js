import * as service from "../services/teamService.js";
export const list = async (req, res, next) => { try { res.json(await service.listTeams()); } catch (e) { next(e); } };
export const get = async (req, res, next) => { try { res.json(await service.getTeam(req.params.id)); } catch (e) { next(e); } };
export const create = async (req, res, next) => { try { res.status(201).json(await service.createTeam(req.body)); } catch (e) { next(e); } };
export const update = async (req, res, next) => { try { res.json(await service.updateTeam(req.params.id, req.body)); } catch (e) { next(e); } };
export const remove = async (req, res, next) => { try { await service.deleteTeam(req.params.id); res.status(204).send(); } catch (e) { next(e); } };
