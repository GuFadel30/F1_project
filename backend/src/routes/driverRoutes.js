import { Router } from "express";
import { list, get, create, update, remove } from "../controllers/driverController.js";
import { authenticate, authorize } from "../middlewares/authMiddleware.js";
import { validateBody } from "../middlewares/validateMiddleware.js";

const router = Router();
router.get("/", list);
router.get("/:id", get);
const validateDriver = validateBody({ name: { required: true }, number: { required: true }, nationality: { required: true }, teamId: { required: true } });
router.post("/", authenticate, authorize("ADMIN"), validateDriver, create);
router.put("/:id", authenticate, authorize("ADMIN"), validateDriver, update);
router.delete("/:id", authenticate, authorize("ADMIN"), remove);
export default router;
