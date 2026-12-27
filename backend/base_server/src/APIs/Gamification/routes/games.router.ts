import { Router } from "express";
import {
  recordClassification,
  penalizeIncorrect,
  getLeaderboard,
} from "../controller/gamecontroller"
import authenticate from "../../../middlewares/authenticate";

const gamerouter = Router();

gamerouter.post("/classify", authenticate, recordClassification);
gamerouter.post("/penalize", authenticate, penalizeIncorrect);
gamerouter.get("/leaderboard", getLeaderboard);

export default gamerouter;
