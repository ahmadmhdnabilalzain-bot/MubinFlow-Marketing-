export type AppLesson = { lesson: { id: string; rule: string;
  repeats: number; createdAt: string; status: string; evidence: string };
  service: string; judge: string; what: string; missed: string;
  clients: string[] };
type Records = { list<T>(c: string): Promise<{ key: string; value: T }[]> };
export function openLessons(records: Records, service?: string):
Promise<AppLesson[]>;
