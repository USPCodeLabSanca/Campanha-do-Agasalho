import { Router } from "express";
import type { ContactController } from "../controllers/ContactController.js";
import { authMiddleware } from "../middlewares/AuthMiddleware.js";

export function createContactRouter(contactController: ContactController): Router {
    const router = Router();

    router.get("/", authMiddleware, (req, res) => contactController.get(req, res));
    router.put("/", authMiddleware, (req, res) => contactController.upsert(req, res));

    return router;
}