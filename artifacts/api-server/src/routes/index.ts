import { Router, type IRouter } from "express";
import healthRouter from "./health";
import ymcaRouter from "./ymca";

const router: IRouter = Router();

router.use(healthRouter);
router.use(ymcaRouter);

export default router;
