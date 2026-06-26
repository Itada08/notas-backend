// src/routes/noteRoutes.js
import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import {
  listNotes,
  getStats,
  createNote,
  updateNote,
  deleteNote,
} from "../controllers/noteControllers.js";

const router = Router();

// Todas as rotas de notas exigem usuario logado
router.use(requireAuth);

router.get("/", listNotes);
router.get("/stats", getStats);
router.post("/", createNote);
router.put("/:id", updateNote);
router.delete("/:id", deleteNote);

export default router;
