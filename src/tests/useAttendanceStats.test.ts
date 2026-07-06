import { renderHook } from "@testing-library/react";

import { useAttendanceStats } from "../hooks/useAttendanceStats";
import type { AttendanceRecord } from "../types/attendance";

const records: AttendanceRecord[] = [
  {
    id: 1,
    student: 101,
    date: "2026-01-01",
    status: "Present",
    markedAt: "",
  },
  {
    id: 2,
    student: 102,
    date: "2026-01-01",
    status: "Absent",
    markedAt: "",
  },
  {
    id: 3,
    student: 103,
    date: "2026-01-01",
    status: "Late",
    markedAt: "",
  },
  {
    id: 4,
    student: 104,
    date: "2026-01-01",
    status: "Present",
    markedAt: "",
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
