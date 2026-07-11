import {
  createAttendanceRecord,
  deleteAttendanceRecord,
  fetchAttendanceRecord,
  fetchAttendanceRecords,
  updateAttendanceRecord,
} from "../api/attendance";

function mockFetchResponse(body: unknown, ok = true): Response {
  return {
    ok,
    statusText: ok ? "OK" : "Bad Request",
    json: async () => body,
  } as Response;
}

const backendRecord = {
  id: 1,
  student: 101,
  date: "2026-07-06",
  status: "Present",
  marked_at: "2026-07-06T12:00:00Z",
};

const mappedRecord = {
  id: 1,
  student: 101,
  date: "2026-07-06",
  status: "Present",
  markedAt: "2026-07-06T12:00:00Z",
};

describe("attendance API", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  test("fetchAttendanceRecords maps marked_at to markedAt", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      mockFetchResponse({
        count: 1,
        next: null,
        previous: null,
        results: [backendRecord],
      }),
    );

    const records = await fetchAttendanceRecords();

    expect(records).toEqual([mappedRecord]);
  });

  test("fetchAttendanceRecord fetches a single record by id", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(mockFetchResponse(backendRecord));

    const record = await fetchAttendanceRecord(1);

    expect(record).toEqual(mappedRecord);
  });

  test("createAttendanceRecord posts the input and returns the mapped record", async () => {
    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(mockFetchResponse(backendRecord));

    const result = await createAttendanceRecord({
      student: 101,
      date: "2026-07-06",
      status: "Present",
    });

    expect(result).toEqual(mappedRecord);
    expect(fetchSpy).toHaveBeenCalledWith(
      expect.stringContaining("/records/"),
      expect.objectContaining({ method: "POST" }),
    );
  });

  test("createAttendanceRecord surfaces a duplicate-record validation error", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      mockFetchResponse(
        {
          non_field_errors: [
            "An attendance record already exists for this student on this date.",
          ],
        },
        false,
      ),
    );

    await expect(
      createAttendanceRecord({
        student: 101,
        date: "2026-07-06",
        status: "Present",
      }),
    ).rejects.toThrow("An attendance record already exists");
  });

  test("updateAttendanceRecord sends a PATCH request", async () => {
    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(mockFetchResponse(backendRecord));

    await updateAttendanceRecord(1, {
      student: 101,
      date: "2026-07-06",
      status: "Late",
    });

    expect(fetchSpy).toHaveBeenCalledWith(
      expect.stringContaining("/records/1/"),
      expect.objectContaining({ method: "PATCH" }),
    );
  });

  test("deleteAttendanceRecord sends a DELETE request", async () => {
    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(mockFetchResponse(null));

    await deleteAttendanceRecord(1);

    expect(fetchSpy).toHaveBeenCalledWith(
      expect.stringContaining("/records/1/"),
      expect.objectContaining({ method: "DELETE" }),
    );
  });
});
