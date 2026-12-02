import { Router } from "express";
import { authenticate, authorize } from "../middlewares/authMiddleware.js";
import { getStandings, updateStandings } from "../services/standingService.js";

const router = Router();
router.get("/:year", async (req, res, next) => { try { res.json(await getStandings(req.params.year)); } catch (e) { next(e); } });
router.put("/:year", authenticate, authorize("ADMIN"), async (req, res, next) => { try { res.json(await updateStandings(req.params.year, req.body)); } catch (e) { next(e); } });
export default router;
