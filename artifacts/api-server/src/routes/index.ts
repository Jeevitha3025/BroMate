import { Router, type IRouter } from "express";
import healthRouter from "./health";
import dashboardRouter from "./dashboard";
import tasksRouter from "./tasks";
import academicRouter from "./academic";
import contentRouter from "./content";
import promptsRouter from "./prompts";
import memoryRouter from "./memory";
import workspacesRouter from "./workspaces";
import scheduleRouter from "./schedule";
import analyticsRouter from "./analytics";
import burnoutRouter from "./burnout";
import simulatorRouter from "./simulator";

const router: IRouter = Router();

router.use(healthRouter);
router.use(dashboardRouter);
router.use(tasksRouter);
router.use(academicRouter);
router.use(contentRouter);
router.use(promptsRouter);
router.use(memoryRouter);
router.use(workspacesRouter);
router.use(scheduleRouter);
router.use(analyticsRouter);
router.use(burnoutRouter);
router.use(simulatorRouter);

export default router;
