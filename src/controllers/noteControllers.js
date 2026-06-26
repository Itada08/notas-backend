// src/controllers/noteControllers.js
import * as noteServices from "../services/noteServices.js";

export async function listNotes(req, res) {
  const notes = await noteServices.listNotesByUser(req.user.id);
  res.json(notes);
}

export async function getStats(req, res) {
  const stats = await noteServices.getNotesStats(req.user.id);
  res.json(stats);
}

export async function createNote(req, res) {
  const { title, content } = req.body;

  if (!title?.trim() || !content?.trim()) {
    return res
      .status(400)
      .json({ error: "Titulo e conteudo sao obrigatorios." });
  }

  const note = await noteServices.createNote(req.user.id, {
    title: title.trim(),
    content: content.trim(),
  });

  res.status(201).json(note);
}

export async function updateNote(req, res) {
  const { id } = req.params;
  const { title, content } = req.body;

  if (!title?.trim() || !content?.trim()) {
    return res
      .status(400)
      .json({ error: "Titulo e conteudo sao obrigatorios." });
  }

  const note = await noteServices.updateNote(req.user.id, id, {
    title: title.trim(),
    content: content.trim(),
  });

  if (!note) {
    return res.status(404).json({ error: "Nota nao encontrada." });
  }

  res.json(note);
}

export async function deleteNote(req, res) {
  const { id } = req.params;
  const deleted = await noteServices.deleteNote(req.user.id, id);

  if (!deleted) {
    return res.status(404).json({ error: "Nota nao encontrada." });
  }

  res.status(204).send();
}
