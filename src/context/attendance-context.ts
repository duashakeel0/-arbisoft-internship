import { createContext } from "react";

import type { AttendanceForm } from "../types/attendance";

export interface AttendanceRecord extends AttendanceForm {
  id: string;
  markedAt: string;
}

export interface AttendanceContextValue {
  records: AttendanceRecord[];
  addRecord: (record: AttendanceForm) => void;
}

export const AttendanceContext = createContext<
  AttendanceContextValue | undefined
>(undefined);
