import { useContext } from "react";

import { AttendanceContext } from "../context/attendance-context";

export function useAttendanceContext() {
  const context = useContext(AttendanceContext);

  if (!context) {
    throw new Error(
      "useAttendanceContext must be used within an AttendanceProvider",
    );
  }

  return context;
}
