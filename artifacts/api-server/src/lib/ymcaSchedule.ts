import {
  GetYmcaScheduleResponse,
  type YmcaScheduleResponse,
} from "@workspace/api-zod";

const SOURCE_URL =
  "https://www.ymcasf.org/program/group-swim-lesson/#schedule";

export async function getYmcaScheduleSnapshot(): Promise<YmcaScheduleResponse> {
  return GetYmcaScheduleResponse.parse({
    status: "unavailable",
    lastCheckedAt: null,
    weekStart: null,
    sourceUrl: SOURCE_URL,
    sessions: [],
  });
}
