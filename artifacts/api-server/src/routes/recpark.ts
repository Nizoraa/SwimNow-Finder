import { Router, type IRouter } from "express";
import { GetRecparkStatusResponse } from "@workspace/api-zod";
import { getRecparkStatusSnapshot } from "../lib/recparkSchedule";

const router: IRouter = Router();

router.get("/recpark-status", async (_req, res): Promise<void> => {
  res.json(GetRecparkStatusResponse.parse(await getRecparkStatusSnapshot()));
});

export default router;
