import * as service from "../services/driverService.js";
export const list = async (req, res, next) => { try { res.json(await service.listDrivers(req.query)); } catch (e) { next(e); } };
export const get = async (req, res, next) => { try { res.json(await service.getDriver(req.params.id)); } catch (e) { next(e); } };
export const create = async (req, res, next) => { try { res.status(201).json(await service.createDriver(req.body)); } catch (e) { next(e); } };
export const update = async (req, res, next) => { try { res.json(await service.updateDriver(req.params.id, req.body)); } catch (e) { next(e); } };
export const remove = async (req, res, next) => { try { await service.deleteDriver(req.params.id); res.status(204).send(); } catch (e) { next(e); } };
