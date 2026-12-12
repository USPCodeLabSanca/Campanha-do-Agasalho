import { Router } from "express";
import type { ProductController } from "../controllers/ProductController.js";
import { authMiddleware } from "../middlewares/AuthMiddleware.js";

// Cria um objeto de roteamento para os endpoints de produtos
export function createProductRouter(productController: ProductController): Router {
    const router = Router();

    // Rotas públicas de leitura
    router.get("/", (req, res) => productController.getAll(req, res));
    router.get("/:id", (req, res) => productController.getById(req, res));

    // Rotas administrativas protegidas por autenticação
    router.post("/", authMiddleware, (req, res) => productController.create(req, res));
    router.put("/:id", authMiddleware, (req, res) => productController.update(req, res));
    router.delete("/:id", authMiddleware, (req, res) => productController.delete(req, res));

    return router;
}