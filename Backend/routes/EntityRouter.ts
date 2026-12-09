import { Router } from "express";
import type { EntityController } from "../controllers/EntityController.js";
import { authMiddleware } from "../middlewares/AuthMiddleware.js";

export function createEntityRouter(entityController: EntityController): Router {
    const router = Router();

    // Rotas públicas de leitura
    router.get("/", (req, res) => entityController.getAll(req, res));
    router.get("/:id", (req, res) => entityController.getById(req, res));

    // Rotas administrativas protegidas por autenticação
    router.post("/", authMiddleware, (req, res) => entityController.create(req, res));
    router.put("/:id", authMiddleware, (req, res) => entityController.update(req, res));
    router.delete("/:id", authMiddleware, (req, res) => entityController.delete(req, res));

    return router;
}