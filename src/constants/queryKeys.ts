export const QUERY_KEYS = {
  students: ["students"] as const,
  records: ["records"] as const,
  record: (id: number) => ["records", id] as const,
  pendingUsers: ["pendingUsers"] as const,
};
