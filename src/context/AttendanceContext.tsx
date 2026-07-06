import { useState } from "react";
import type { ReactNode } from "react";

import type { AttendanceForm } from "../types/attendance";
import { AttendanceContext } from "./attendance-context";
import type { AttendanceRecord } from "./attendance-context";

export function AttendanceProvider({ children }: { children: ReactNode }) {
  const [records, setRecords] = useState<AttendanceRecord[]>([]);

  const addRecord = (record: AttendanceForm) => {
    setRecords((prev) => [
      ...prev,
      {
        ...record,
        id: crypto.randomUUID(),
        markedAt: new Date().toISOString(),
      },
    ]);
  };

  return (
    <AttendanceContext.Provider value={{ records, addRecord }}>
      {children}
    </AttendanceContext.Provider>
  );
}
