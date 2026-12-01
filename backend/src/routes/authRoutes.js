import { Router } from "express";
import { register, login, me } from "../controllers/authController.js";
import { authenticate } from "../middlewares/authMiddleware.js";
import { validateBody } from "../middlewares/validateMiddleware.js";

const router = Router();
router.post("/register", validateBody({ name: { required: true, minLength: 2 }, email: { required: true, email: true }, password: { required: true, minLength: 6 } }), register);
router.post("/login", validateBody({ email: { required: true, email: true }, password: { required: true } }), login);
router.get("/me", authenticate, me);
export default router;
