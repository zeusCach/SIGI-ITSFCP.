import type { PrismaClient } from '../../generated/prisma/client.js';
import type { IncidentRepository } from './incident.js';

const incidentInclude = {
  space: { select: { code: true, name: true, building: { select: { name: true } } } },
  history: { orderBy: { changedAt: 'asc' as const }, select: { fromStatus: true, toStatus: true, note: true, changedAt: true } },
};

export function createPrismaIncidentRepository(prisma: PrismaClient): IncidentRepository {
  return {
    list() {
      return prisma.incident.findMany({
        include: incidentInclude,
        orderBy: { createdAt: 'desc' },
      });
    },

    async create(input) {
      const space = await prisma.space.findUnique({ where: { code: input.spaceCode } });
      if (!space) return null;

      return prisma.incident.create({
        data: {
          title: input.title,
          description: input.description,
          category: input.category,
          spaceId: space.id,
          history: { create: { toStatus: 'OPEN', note: 'Incidencia registrada.' } },
        },
        include: incidentInclude,
      });
    },

    async assign(id, assignee) {
      return prisma.$transaction(async transaction => {
        const current = await transaction.incident.findUnique({ where: { id }, select: { status: true } });
        if (!current || current.status !== 'OPEN') return null;
        return transaction.incident.update({
          where: { id },
          data: {
            assignee,
            status: 'IN_PROGRESS',
            history: { create: { fromStatus: 'OPEN', toStatus: 'IN_PROGRESS', note: `Asignada a ${assignee}.` } },
          },
          include: incidentInclude,
        });
      });
    },

    async resolve(id, resolution) {
      return prisma.$transaction(async transaction => {
        const current = await transaction.incident.findUnique({ where: { id }, select: { status: true } });
        if (!current || current.status !== 'IN_PROGRESS') return null;
        return transaction.incident.update({
          where: { id },
          data: {
            resolution,
            status: 'RESOLVED',
            resolvedAt: new Date(),
            history: { create: { fromStatus: 'IN_PROGRESS', toStatus: 'RESOLVED', note: resolution } },
          },
          include: incidentInclude,
        });
      });
    },
  };
}
