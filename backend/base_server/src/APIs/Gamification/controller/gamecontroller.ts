import { Request, Response } from "express";
import Gameuser from "../model/Gameuser";
import Prediction from "../model/predictionmodel";
import { checkAchievements } from "../model/achievement";
import { IAuthenticateRequest } from "../../../types/types";
import { IUser } from "../../user/_shared/types/users.interface";

const getOrCreateGameUser = async (authUser: IUser, userObjectId?: string) => {
  let user = await Gameuser.findOne({ email: authUser.email });
  if (!user) {
    user = await Gameuser.create({
      name: authUser.name || authUser.email,
      email: authUser.email,
      userId: userObjectId,
    });
  } else if (userObjectId && !user.userId) {
    user.userId = userObjectId as never;
    await user.save();
  }
  return user;
};

export const recordClassification = async (req: Request, res: Response) => {
  try {
    const authReq = req as unknown as IAuthenticateRequest;
    const authUser = authReq.authenticatedUser;
    if (!authUser?.email) {
      return res.status(401).json({ message: "Authentication required" });
    }

    const { label, confidence } = req.body;
    if (!label || confidence === undefined) {
      return res.status(400).json({ message: "label and confidence are required" });
    }

    const user = await getOrCreateGameUser(authUser, authReq.user?.id || authReq.user?._id);
    const userId = user._id;

    // Save prediction log
    const prediction = await Prediction.create({ user: userId, label, confidence });

    // Award points
    let points = 0;
    if (confidence > 0.7) points = 10;
    else if (confidence >= 0.5) points = 5;

    user.points += points;

    // Daily streak
    const today = new Date().toDateString();
    const lastActive = user.lastActive ? user.lastActive.toDateString() : null;

    if (lastActive === today) {
      // Already logged today → do nothing
    } else {
      // New active day
      if (
        user.lastActive &&
        new Date(user.lastActive).getTime() >= Date.now() - 1000 * 60 * 60 * 24 * 2
      ) {
        user.dailyStreak += 1;
      } else {
        user.dailyStreak = 1;
      }
      user.lastActive = new Date();
    }

    // Check achievements
    const totalPred = await Prediction.countDocuments({ user: userId });
    const newBadges = checkAchievements(totalPred);

    newBadges.forEach((b) => {
      if (!user.badges.includes(b)) user.badges.push(b);
    });

    await user.save();

    return res.json({
      success: true,
      pointsAwarded: points,
      streak: user.dailyStreak,
      badgesUnlocked: newBadges,
      prediction,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Server Error" });
  }
};
//penalizeincorrectness 
export const penalizeIncorrect = async (req: Request, res: Response) => {
  try {
    const authReq = req as unknown as IAuthenticateRequest;
    const authUser = authReq.authenticatedUser;
    if (!authUser?.email) {
      return res.status(401).json({ message: "Authentication required" });
    }

    const { predictionId } = req.body;
    if (!predictionId) {
      return res.status(400).json({ message: "predictionId is required" });
    }

    const user = await getOrCreateGameUser(authUser, authReq.user?.id || authReq.user?._id);

    const pred = await Prediction.findById(predictionId);
    if (!pred) return res.status(404).json({ message: "Prediction not found" });
    if (String(pred.user) !== String(user._id)) {
      return res.status(403).json({ message: "Cannot penalize another user's prediction" });
    }

    pred.flagged = true;
    await pred.save();

    user.points -= 2;
    if (user.points < 0) user.points = 0;

    await user.save();

    return res.json({ success: true, message: "User penalized -2 points" });
  } catch (err) {
    return res.status(500).json({ message: "Server Error" });
  }
};
// Get current user's gamification stats
export const getMyStats = async (req: Request, res: Response) => {
  try {
    const authReq = req as unknown as IAuthenticateRequest;
    const authUser = authReq.authenticatedUser;
    if (!authUser?.email) {
      return res.status(401).json({ message: "Authentication required" });
    }

    const user = await Gameuser.findOne({ email: authUser.email });
    const scans = user ? await Prediction.countDocuments({ user: user._id }) : 0;

    return res.json({
      success: true,
      data: {
        points: user?.points ?? 0,
        badges: user?.badges ?? [],
        dailyStreak: user?.dailyStreak ?? 0,
        scans,
        lastActive: user?.lastActive ?? null,
      },
    });
  } catch (err) {
    return res.status(500).json({ message: "Server Error" });
  }
};

// Redeem points for a reward
export const redeemReward = async (req: Request, res: Response) => {
  try {
    const authReq = req as unknown as IAuthenticateRequest;
    const authUser = authReq.authenticatedUser;
    if (!authUser?.email) {
      return res.status(401).json({ message: "Authentication required" });
    }

    const { pointsCost, label } = req.body;
    const cost = Number(pointsCost);
    if (!cost || cost <= 0) {
      return res.status(400).json({ message: "Valid pointsCost is required" });
    }

    const user = await getOrCreateGameUser(authUser, authReq.user?.id || authReq.user?._id);
    if (user.points < cost) {
      return res.status(400).json({ message: "Not enough points" });
    }

    user.points -= cost;
    await user.save();

    return res.json({
      success: true,
      message: `${label || "Reward"} redeemed successfully`,
      data: { points: user.points },
    });
  } catch (err) {
    return res.status(500).json({ message: "Server Error" });
  }
};

//leaderboards
export const getLeaderboard = async (_req: Request, res: Response) => {
  try {
    const users = await Gameuser.find()
      .sort({ points: -1 })
      .limit(10)
      .select("name points badges dailyStreak userId");

    const data = await Promise.all(
      users.map(async (u) => ({
        ...u.toObject(),
        scans: await Prediction.countDocuments({ user: u._id }),
      }))
    );

    return res.json({ success: true, data });
  } catch (err) {
    return res.status(500).json({ message: "Server Error" });
  }
};
