import type {
  AttendanceRecord,
  AttendanceRecordInput,
} from "../types/attendance";
import { API_BASE_URL, ensureOkOrThrow, parseJsonOrThrow } from "./client";

// Shape DRF's AttendanceRecordSerializer actually returns.
interface AttendanceRecordResponse {
  id: number;
  student: number;
  date: string;
  status: string;
  marked_at: string;
}

function mapRecord(data: AttendanceRecordResponse): AttendanceRecord {
  return {
    id: data.id,
    student: data.student,
    date: data.date,
    status: data.status as AttendanceRecord["status"],
    markedAt: data.marked_at,
  };
}

export async function fetchAttendanceRecords(): Promise<AttendanceRecord[]> {
  const response = await fetch(`${API_BASE_URL}/records/`);
  const data = await parseJsonOrThrow<AttendanceRecordResponse[]>(response);
  return data.map(mapRecord);
}

export async function fetchAttendanceRecord(
  id: number,
): Promise<AttendanceRecord> {
  const response = await fetch(`${API_BASE_URL}/records/${id}/`);
  const data = await parseJsonOrThrow<AttendanceRecordResponse>(response);
  return mapRecord(data);
}

export async function createAttendanceRecord(
  input: AttendanceRecordInput,
): Promise<AttendanceRecord> {
  const response = await fetch(`${API_BASE_URL}/records/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  const data = await parseJsonOrThrow<AttendanceRecordResponse>(response);
  return mapRecord(data);
}

export async function updateAttendanceRecord(
  id: number,
  input: AttendanceRecordInput,
): Promise<AttendanceRecord> {
  const response = await fetch(`${API_BASE_URL}/records/${id}/`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  const data = await parseJsonOrThrow<AttendanceRecordResponse>(response);
  return mapRecord(data);
}

export async function deleteAttendanceRecord(id: number): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/records/${id}/`, {
    method: "DELETE",
  });
  await ensureOkOrThrow(response);
}
