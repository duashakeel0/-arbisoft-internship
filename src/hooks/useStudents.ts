import { useQuery } from "@tanstack/react-query";

import { QUERY_KEYS } from "../constants/queryKeys";
import { fetchStudents } from "../api/students";

export function useStudents() {
  return useQuery({
    queryKey: QUERY_KEYS.students,
    queryFn: fetchStudents,
  });
}
