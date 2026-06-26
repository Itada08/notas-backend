export async function getNotesStats(userId) {
  const now = new Date();

  const startOfWeek = new Date(now);
  startOfWeek.setDate(now.getDate() - now.getDay());
  startOfWeek.setHours(0, 0, 0, 0);

  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  const [total, thisWeek, thisMonth] = await Promise.all([
    prisma.note.count({ where: { userId } }),
    prisma.note.count({
      where: { userId, createdAt: { gte: startOfWeek } },
    }),
    prisma.note.count({
      where: { userId, createdAt: { gte: startOfMonth } },
    }),
  ]);

  return {
    total,
    thisWeek,
    thisMonth,
  };
}