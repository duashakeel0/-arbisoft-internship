import type { AttendanceRecord, AttendanceRecordInput } from "../types/attendance";
import type { PaginatedResponse } from "./client";
import { API_BASE_URL, apiFetch, ensureOkOrThrow, parseJsonOrThrow } from "./client";
import type { AttendanceRecordResponse } from "../utils/attendanceMapper";
import { mapRecord } from "../utils/attendanceMapper";

const RECORDS_ENDPOINT = `${API_BASE_URL}/records/`;

/** Fetches all attendance records. */
export async function fetchAttendanceRecords(): Promise<AttendanceRecord[]> {
  const response = await apiFetch(RECORDS_ENDPOINT);
  const data =
    await parseJsonOrThrow<PaginatedResponse<AttendanceRecordResponse>>(
      response,
    );
  return data.results.map(mapRecord);
}

/** Fetches a single attendance record by id. */
export async function fetchAttendanceRecord(
  id: number,
): Promise<AttendanceRecord> {
  const response = await apiFetch(`${RECORDS_ENDPOINT}${id}/`);
  const data = await parseJsonOrThrow<AttendanceRecordResponse>(response);
  return mapRecord(data);
}

/** Creates a new attendance record. */
export async function createAttendanceRecord(
  input: AttendanceRecordInput,
): Promise<AttendanceRecord> {
  const response = await apiFetch(RECORDS_ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  const data = await parseJsonOrThrow<AttendanceRecordResponse>(response);
  return mapRecord(data);
}

/** Partially updates an existing attendance record. */
export async function updateAttendanceRecord(
  id: number,
  input: AttendanceRecordInput,
): Promise<AttendanceRecord> {
  const response = await apiFetch(`${RECORDS_ENDPOINT}${id}/`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  const data = await parseJsonOrThrow<AttendanceRecordResponse>(response);
  return mapRecord(data);
}

/** Deletes an attendance record by id. */
export async function deleteAttendanceRecord(id: number): Promise<void> {
  const response = await apiFetch(`${RECORDS_ENDPOINT}${id}/`, {
    method: "DELETE",
  });
  await ensureOkOrThrow(response);
}
