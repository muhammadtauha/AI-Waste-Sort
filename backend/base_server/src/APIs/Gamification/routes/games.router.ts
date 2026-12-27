import { Router } from "express";
import {
  recordClassification,
  penalizeIncorrect,
  getLeaderboard,
  getMyStats,
  redeemReward,
} from "../controller/gamecontroller"
import authenticate from "../../../middlewares/authenticate";

const gamerouter = Router();

gamerouter.post("/classify", authenticate, recordClassification);
gamerouter.post("/penalize", authenticate, penalizeIncorrect);
gamerouter.get("/leaderboard", getLeaderboard);
gamerouter.get("/me", authenticate, getMyStats);
gamerouter.post("/redeem", authenticate, redeemReward);

export default gamerouter;
