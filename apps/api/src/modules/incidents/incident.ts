export const incidentCategories = ['QUALITY', 'SAFETY', 'ENVIRONMENT', 'ENERGY'] as const;
export type IncidentCategory = (typeof incidentCategories)[number];

export const incidentStatuses = ['OPEN', 'IN_PROGRESS', 'RESOLVED'] as const;
export type IncidentStatus = (typeof incidentStatuses)[number];

export type IncidentRecord = {
  id: string;
  title: string;
  description: string;
  category: IncidentCategory;
  status: IncidentStatus;
  assignee: string | null;
  resolution: string | null;
  createdAt: Date;
  updatedAt: Date;
  resolvedAt: Date | null;
  space: { code: string; name: string; building: { name: string } };
  history: Array<{
    fromStatus: IncidentStatus | null;
    toStatus: IncidentStatus;
    note: string | null;
    changedAt: Date;
  }>;
};

export interface IncidentRepository {
  list(): Promise<IncidentRecord[]>;
  create(input: {
    title: string;
    description: string;
    category: IncidentCategory;
    spaceCode: string;
  }): Promise<IncidentRecord | null>;
  assign(id: string, assignee: string): Promise<IncidentRecord | null>;
  resolve(id: string, resolution: string): Promise<IncidentRecord | null>;
}
