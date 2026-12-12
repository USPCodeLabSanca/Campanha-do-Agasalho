import { Router } from "express";
import { YearController } from "../controllers/YearController.js";
import { authMiddleware } from "../middlewares/AuthMiddleware.js";

export function createYearRouter(yearController: YearController): Router {
    // Declaração do objeto de roteamento
    const router = Router();

    // Vínculo da controller com os endpoints
    router.get("/", (req, res) => yearController.getAll(req, res));
    router.get("/:year", (req, res) => yearController.getByYear(req, res));

    // Rotas administrativas protegidas por autenticação
    router.post("/", authMiddleware, (req, res) => yearController.create(req, res));
    router.put("/:id", authMiddleware, (req, res) => yearController.update(req, res));
    router.delete("/:id", authMiddleware, (req, res) => yearController.delete(req, res));

    return router;
}