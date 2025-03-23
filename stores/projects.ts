import { create } from 'zustand';

interface ProjectData {
  files: Record<string, string>;
  explanation: string;
}

interface ProjectStore {
  projects: Map<string, ProjectData>;
  set: (id: string, data: ProjectData) => void;
  get: (id: string) => ProjectData | undefined;
}

export const projectsStore = create<ProjectStore>((set, get) => ({
  projects: new Map(),
  set: (id, data) => set(state => {
    state.projects.set(id, data);
    return { projects: state.projects };
  }),
  get: (id) => get().projects.get(id),
})); 