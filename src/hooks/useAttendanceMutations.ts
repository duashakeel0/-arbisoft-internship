import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";

import { QUERY_KEYS } from "../constants/queryKeys";
import type { AttendanceRecordInput } from "../types/attendance";
import {
  createAttendanceRecord,
  deleteAttendanceRecord,
  updateAttendanceRecord,
} from "../api/attendance";

export function useAttendanceMutations(onSettled?: () => void) {
  const queryClient = useQueryClient();

  const createMutation = useMutation({
    mutationFn: createAttendanceRecord,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.records });
      toast.success("Attendance marked successfully!");
      onSettled?.();
    },
    onError: (error) => {
      toast.error(
        error instanceof Error ? error.message : "Failed to mark attendance.",
      );
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({
      id,
      input,
    }: {
      id: number;
      input: AttendanceRecordInput;
    }) => updateAttendanceRecord(id, input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.records });
      toast.success("Attendance record updated!");
      onSettled?.();
    },
    onError: (error) => {
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to update attendance record.",
      );
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteAttendanceRecord,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.records });
      toast.success("Attendance record deleted.");
    },
    onError: (error) => {
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to delete attendance record.",
      );
    },
  });

  return { createMutation, updateMutation, deleteMutation };
}
