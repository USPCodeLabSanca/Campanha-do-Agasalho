import { Router } from "express";
import type { MilestoneController } from "../controllers/MilestoneController.js";
import { authMiddleware } from "../middlewares/AuthMiddleware.js";

export function createMilestoneRouter(milestoneController: MilestoneController): Router {
    const router = Router();

    router.get("/", (req, res) => milestoneController.getAll(req, res));

    // Rotas administrativas protegidas por autenticação
    router.post("/", authMiddleware, (req, res) => milestoneController.create(req, res));
    router.put("/:id", authMiddleware, (req, res) => milestoneController.update(req, res));
    router.delete("/:id", authMiddleware, (req, res) => milestoneController.delete(req, res));

    return router;
}