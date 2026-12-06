import { Router } from "express";
import type { CollectController } from "../controllers/CollectController.js";
// import { authMiddleware } from "../middlewares/AuthMiddleware.js";

export function createCollectRouter(collectController: CollectController): Router {
    const router = Router();

    // Rotas públicas
    router.get("/", (req, res) => collectController.getAll(req, res));
    router.get("/:id", (req, res) => collectController.getById(req, res));

    // Rotas administrativas (ativar authMiddleware quando o fluxo de auth estiver fechado)
    router.post("/", (req, res) => collectController.create(req, res));
    router.put("/:id", (req, res) => collectController.update(req, res));
    router.delete("/:id", (req, res) => collectController.delete(req, res));

    return router;
}