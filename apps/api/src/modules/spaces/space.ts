export type Space = {
  id: string;
  code: string;
  name: string;
  type: 'CLASSROOM' | 'LABORATORY' | 'OFFICE';
  building: { id: string; name: string };
};

export interface SpaceRepository {
  list(): Promise<Space[]>;
}
