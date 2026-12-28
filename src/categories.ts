export const categories = [
  'JavaScript',
  'React',
  'Frontend Engineering',
  'System Design',
  'Agentic AI',
] as const;
export const slug = (name: string) => name.toLowerCase().replaceAll(' ', '-');
