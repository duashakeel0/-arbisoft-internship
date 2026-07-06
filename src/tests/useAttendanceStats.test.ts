import { renderHook } from "@testing-library/react";

import { useAttendanceStats } from "../hooks/useAttendanceStats";
import type { AttendanceRecord } from "../context/attendance-context";

const records: AttendanceRecord[] = [
  {
    id: "1",
    markedAt: "",
    studentName: "Ali",
    studentId: "S1",
    date: "2026-01-01",
    status: "Present",
  },
  {
    id: "2",
    markedAt: "",
    studentName: "Sara",
    studentId: "S2",
    date: "2026-01-01",
    status: "Absent",
  },
  {
    id: "3",
    markedAt: "",
    studentName: "Bilal",
    studentId: "S3",
    date: "2026-01-01",
    status: "Late",
  },
  {
    id: "4",
    markedAt: "",
    studentName: "Ayesha",
    studentId: "S4",
    date: "2026-01-01",
    status: "Present",
  },
];

describe("useAttendanceStats", () => {
  test("computes totals by status", () => {
    const { result } = renderHook(() => useAttendanceStats(records));

    expect(result.current).toEqual({
      total: 4,
      present: 2,
      absent: 1,
      late: 1,
    });
  });

  test("returns all zeros for an empty record list", () => {
    const { result } = renderHook(() => useAttendanceStats([]));

    expect(result.current).toEqual({
      total: 0,
      present: 0,
      absent: 0,
      late: 0,
    });
  });
});
