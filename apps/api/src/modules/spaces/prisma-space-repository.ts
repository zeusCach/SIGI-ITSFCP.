import type { PrismaClient } from '../../generated/prisma/client.js';
import type { SpaceRepository } from './space.js';

export function createPrismaSpaceRepository(prisma: PrismaClient): SpaceRepository {
  return {
    async list() {
      return prisma.space.findMany({
        select: {
          id: true,
          code: true,
          name: true,
          type: true,
          building: { select: { id: true, name: true } },
        },
        orderBy: { code: 'asc' },
      });
    },
  };
}
