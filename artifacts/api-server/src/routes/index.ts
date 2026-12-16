import { Router, type IRouter } from "express";
import healthRouter from "./health";
import ymcaRouter from "./ymca";
import recparkRouter from "./recpark";

const router: IRouter = Router();

router.use(healthRouter);
router.use(ymcaRouter);
router.use(recparkRouter);

export default router;
