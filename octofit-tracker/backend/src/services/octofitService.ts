import { Activity, Team, User, Workout } from '../models/index.js';

export async function listActivities() {
  return Activity.find().lean();
}

export async function createActivity(input: unknown) {
  if (typeof input !== 'object' || input === null) {
    throw Object.assign(new Error('Activity request body must be an object'), { status: 400 });
  }
  const { userId, teamId, type, minutes } = input as Record<string, unknown>;
  if (!userId || !teamId || !type || minutes === undefined) {
    throw Object.assign(new Error('Activity requires userId, teamId, type, and minutes'), { status: 400 });
  }
  
  if (typeof userId !== 'string' || !isValidObjectId(userId)) {
    throw Object.assign(new Error('userId must be a valid ObjectId'), { status: 400 });
  }
  
  if (typeof teamId !== 'string' || !isValidObjectId(teamId)) {
    throw Object.assign(new Error('teamId must be a valid ObjectId'), { status: 400 });
  }
  
  const user = await User.findById(userId);
  if (!user) {
    throw Object.assign(new Error('User not found'), { status: 404 });
  }
  
  const team = await Team.findById(teamId);
  if (!team) {
    throw Object.assign(new Error('Team not found'), { status: 404 });
  }
  
  const points = typeof minutes === 'number' ? minutes : 0;
  const activity = await Activity.create({
    user: userId,
    team: teamId,
    type,
    minutes,
    points,
    occurredAt: new Date(),
  });
  
  return activity.toObject();
}

export async function listTeams() {
  return Team.find().lean();
}

export async function createTeam(input: unknown) {
  if (typeof input !== 'object' || input === null) {
    throw Object.assign(new Error('Team request body must be an object'), { status: 400 });
  }
  const { name, mascot, members } = input as Record<string, unknown>;
  if (!name) {
    throw Object.assign(new Error('Team requires a name'), { status: 400 });
  }
  
  const team = await Team.create({
    name,
    mascot,
    members: members || [],
  });
  
  return team.toObject();
}

export async function getLeaderboard() {
  const pipeline = [
    { $group: { _id: '$team', totalPoints: { $sum: '$points' } } },
    { $lookup: { from: 'teams', localField: '_id', foreignField: '_id', as: 'teamInfo' } },
    { $unwind: '$teamInfo' },
    { $sort: { totalPoints: -1 } },
    { $project: { _id: 0, teamName: '$teamInfo.name', totalPoints: 1 } },
  ] as Parameters<typeof Activity.aggregate>[0];
  
  const results = await Activity.aggregate(pipeline);
  return results.map((item: { teamName: string; totalPoints: number }, index: number) => ({
    teamName: item.teamName,
    totalPoints: item.totalPoints,
    rank: index + 1,
  }));
}

export async function suggestWorkouts(userEmail: string) {
  const user = await User.findOne({ email: userEmail });
  if (!user) {
    throw Object.assign(new Error('User not found'), { status: 404 });
  }
  
  const recentActivity = await Activity.findOne({ user: user._id }).sort({ occurredAt: -1 });
  
  let suggestions: Array<{ title?: string; focus: string; minutes: number; difficulty: string; reason: string }> = [];
  
  if (recentActivity) {
    const matchedWorkouts = await Workout.find({ focus: { $in: [recentActivity.type, user.fitnessGoal] } }).lean();
    if (matchedWorkouts.length > 0) {
      suggestions = matchedWorkouts.map((w) => ({
        title: w.title || '',
        focus: w.focus,
        minutes: w.minutes,
        difficulty: w.difficulty,
        reason: `Matches your recent ${recentActivity.type} activity and ${user.fitnessGoal} goal`,
      }));
    } else {
      const goalMatched = await Workout.findOne({ focus: user.fitnessGoal }).lean();
      if (goalMatched) {
        suggestions = [{
          title: goalMatched.title || '',
          focus: goalMatched.focus,
          minutes: goalMatched.minutes,
          difficulty: goalMatched.difficulty,
          reason: `Aligns with your ${user.fitnessGoal} fitness goal`,
        }];
      }
    }
  } else {
    const goalMatched = await Workout.findOne({ focus: user.fitnessGoal }).lean();
    if (goalMatched) {
      suggestions = [{
        title: goalMatched.title || '',
        focus: goalMatched.focus,
        minutes: goalMatched.minutes,
        difficulty: goalMatched.difficulty,
        reason: `Aligns with your ${user.fitnessGoal} fitness goal`,
      }];
    }
  }
  
  if (suggestions.length === 0) {
    const fallback = await Workout.findOne().lean();
    if (fallback) {
      suggestions = [{
        title: fallback.title || '',
        focus: fallback.focus,
        minutes: fallback.minutes,
        difficulty: fallback.difficulty,
        reason: 'Available workout option',
      }];
    }
  }
  
  return suggestions;
}

function isValidObjectId(id: unknown): boolean {
  if (typeof id !== 'string') return false;
  return /^[a-f\d]{24}$/i.test(id);
}

export { User };
