import { Router } from "express";
import { authenticate } from "../middlewares/authMiddleware.js";
import { list, add, remove } from "../controllers/favoriteController.js";

const router = Router();
router.use(authenticate);
router.get("/", list);
router.post("/:driverId", add);
router.delete("/:driverId", remove);
export default router;
