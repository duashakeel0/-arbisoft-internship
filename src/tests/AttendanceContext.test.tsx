import { renderHook, act } from "@testing-library/react";
import type { ReactNode } from "react";

import { AttendanceProvider } from "../context/AttendanceContext";
import { useAttendanceContext } from "../hooks/useAttendanceContext";

function wrapper({ children }: { children: ReactNode }) {
  return <AttendanceProvider>{children}</AttendanceProvider>;
}

describe("AttendanceContext", () => {
  test("starts with no records", () => {
    const { result } = renderHook(() => useAttendanceContext(), { wrapper });

    expect(result.current.records).toHaveLength(0);
  });

  test("addRecord appends a new record with a generated id", () => {
    const { result } = renderHook(() => useAttendanceContext(), { wrapper });

    act(() => {
      result.current.addRecord({
        studentName: "Ali Khan",
        studentId: "S123",
        date: "2026-07-02",
        status: "Present",
      });
    });

    expect(result.current.records).toHaveLength(1);
    expect(result.current.records[0]).toMatchObject({
      studentName: "Ali Khan",
      studentId: "S123",
      status: "Present",
    });
    expect(result.current.records[0].id).toBeTruthy();
  });

  test("throws when used outside of an AttendanceProvider", () => {
    expect(() => renderHook(() => useAttendanceContext())).toThrow(
      "useAttendanceContext must be used within an AttendanceProvider",
    );
  });
});
