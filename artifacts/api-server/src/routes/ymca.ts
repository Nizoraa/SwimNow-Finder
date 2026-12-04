import { Router, type IRouter } from "express";
import { GetYmcaScheduleResponse } from "@workspace/api-zod";
import { getYmcaScheduleSnapshot } from "../lib/ymcaSchedule";

const router: IRouter = Router();

router.get("/ymca/schedule", async (_req, res): Promise<void> => {
  res.json(GetYmcaScheduleResponse.parse(await getYmcaScheduleSnapshot()));
});

export default router;
