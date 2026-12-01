import { Router } from "express";
import { list, get, create, update, remove } from "../controllers/teamController.js";
import { authenticate, authorize } from "../middlewares/authMiddleware.js";
import { validateBody } from "../middlewares/validateMiddleware.js";

const router = Router();
router.get("/", list);
router.get("/:id", get);
const validateTeam = validateBody({ name: { required: true }, country: { required: true } });
router.post("/", authenticate, authorize("ADMIN"), validateTeam, create);
router.put("/:id", authenticate, authorize("ADMIN"), validateTeam, update);
router.delete("/:id", authenticate, authorize("ADMIN"), remove);
export default router;
