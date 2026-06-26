// src/services/noteServices.js
import { prisma } from "../lib/prisma.js";

// O Prisma retorna o id da Note como BigInt, que o JSON.stringify nao
// sabe serializar sozinho. Convertendo aqui pra nao vazar esse detalhe
// pros controllers/rotas.
function serializeNote(note) {
  return {
    id: note.id.toString(),
    title: note.title,
    content: note.content,
    createdAt: note.createdAt,
    updatedAt: note.updatedAt,
  };
}

export async function listNotesByUser(userId) {
  const notes = await prisma.note.findMany({
    where: { userId },
    orderBy: { updatedAt: "desc" },
  });

  return notes.map(serializeNote);
}

export async function createNote(userId, { title, content }) {
  const note = await prisma.note.create({
    data: { title, content, userId },
  });

  return serializeNote(note);
}

export async function updateNote(userId, id, { title, content }) {
  // updateMany com userId no where garante que ninguem edite nota de outro usuario
  const result = await prisma.note.updateMany({
    where: { id: BigInt(id), userId },
    data: { title, content },
  });

  if (result.count === 0) return null;

  const note = await prisma.note.findUnique({ where: { id: BigInt(id) } });
  return serializeNote(note);
}

export async function deleteNote(userId, id) {
  const result = await prisma.note.deleteMany({
    where: { id: BigInt(id), userId },
  });

  return result.count > 0;
}

export async function getNotesStats(userId) {
  const now = new Date();

  const startOfWeek = new Date(now);
  startOfWeek.setDate(now.getDate() - now.getDay());
  startOfWeek.setHours(0, 0, 0, 0);

  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  const ninetyDaysAgo = new Date(now);
  ninetyDaysAgo.setDate(now.getDate() - 89);
  ninetyDaysAgo.setHours(0, 0, 0, 0);

  const [total, thisWeek, thisMonth, lastNote, recentNotes] =
    await Promise.all([
      prisma.note.count({ where: { userId } }),
      prisma.note.count({
        where: { userId, createdAt: { gte: startOfWeek } },
      }),
      prisma.note.count({
        where: { userId, createdAt: { gte: startOfMonth } },
      }),
      prisma.note.findFirst({
        where: { userId },
        orderBy: { updatedAt: "desc" },
        select: { updatedAt: true },
      }),
      prisma.note.findMany({
        where: { userId, createdAt: { gte: ninetyDaysAgo } },
        select: { createdAt: true },
      }),
    ]);

  // Monta a serie diaria dos ultimos 90 dias, com zero nos dias sem notas,
  // pra alimentar o grafico sem buracos.
  const dayMap = new Map();
  for (let i = 0; i < 90; i++) {
    const d = new Date(ninetyDaysAgo);
    d.setDate(ninetyDaysAgo.getDate() + i);
    dayMap.set(d.toISOString().slice(0, 10), 0);
  }
  for (const note of recentNotes) {
    const key = note.createdAt.toISOString().slice(0, 10);
    if (dayMap.has(key)) {
      dayMap.set(key, dayMap.get(key) + 1);
    }
  }
  const timeseries = Array.from(dayMap.entries()).map(([date, notas]) => ({
    date,
    notas,
  }));

  return {
    total,
    thisWeek,
    thisMonth,
    lastUpdatedAt: lastNote?.updatedAt ?? null,
    timeseries,
  };
}
