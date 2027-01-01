export function settle(talks: object[], spec: object,
  at?: () => string): Promise<object>;
export function talksAt(file: string):
  { talks: object[]; save: () => void };
