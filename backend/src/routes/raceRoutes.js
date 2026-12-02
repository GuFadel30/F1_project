import { Router } from "express";
import { authenticate, authorize } from "../middlewares/authMiddleware.js";
import { prisma } from "../config/database.js";
import { getRace, getRaceResult, getPrediction, listRaces, savePrediction, saveRaceResult } from "../services/raceService.js";

const router = Router();
router.get("/", async (req, res, next) => { try { res.json(await listRaces(req.query.year)); } catch (e) { next(e); } });
router.get("/:id", async (req, res, next) => { try { res.json(await getRace(req.params.id)); } catch (e) { next(e); } });
router.get("/:id/prediction", authenticate, async (req, res, next) => { try { res.json(await getPrediction(req.user.id, req.params.id)); } catch (e) { next(e); } });
router.put("/:id/prediction", authenticate, async (req, res, next) => { try { res.json(await savePrediction(req.user.id, req.params.id, req.body)); } catch (e) { next(e); } });
router.get("/:id/result", async (req, res, next) => { try { res.json(await getRaceResult(req.params.id)); } catch (e) { next(e); } });
router.put("/:id/result", authenticate, authorize("ADMIN"), async (req, res, next) => { try { res.json(await saveRaceResult(req.params.id, req.body)); } catch (e) { next(e); } });
export default router;
