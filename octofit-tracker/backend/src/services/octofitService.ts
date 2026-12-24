import mongoose from 'mongoose';
import { Activity, Team, User, Workout } from '../models/index.js';

function httpError(status: number, message: string) {
  return Object.assign(new Error(message), { status });
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function validObjectId(value: unknown): value is string {
  return typeof value === 'string' && mongoose.isValidObjectId(value);
}

function nonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

export async function listActivities() {
  return Activity.find().lean();
}

export async function createActivity(input: unknown) {
  if (!isRecord(input)) throw httpError(400, 'Activity input is required');

  const { userId, teamId, type, minutes } = input;
  if (!validObjectId(userId) || !validObjectId(teamId)) {
    throw httpError(400, 'A valid userId and teamId are required');
  }
  if (!nonEmptyString(type)) throw httpError(400, 'Activity type is required');
  if (typeof minutes !== 'number' || !Number.isFinite(minutes) || minutes <= 0) {
    throw httpError(400, 'Activity minutes must be a positive number');
  }

  const [user, team] = await Promise.all([
    User.exists({ _id: userId }),
    Team.exists({ _id: teamId }),
  ]);
  if (!user || !team) throw httpError(404, 'User or team was not found');

  try {
    return await Activity.create({
      user: userId,
      team: teamId,
      type,
      minutes,
      points: minutes,
      occurredAt: new Date(),
    });
  } catch (error) {
    if (error instanceof mongoose.Error.ValidationError || error instanceof mongoose.Error.CastError) {
      throw httpError(400, error.message);
    }
    throw error;
  }
}

export async function listTeams() {
  return Team.find().lean();
}

export async function createTeam(input: unknown) {
  if (!isRecord(input)) throw httpError(400, 'Team input is required');

  const { name, mascot, members = [] } = input;
  if (!nonEmptyString(name)) throw httpError(400, 'Team name is required');
  if (!nonEmptyString(mascot)) throw httpError(400, 'Team mascot is required');
  if (!Array.isArray(members) || !members.every(validObjectId)) {
    throw httpError(400, 'Team members must contain valid user IDs');
  }

  const uniqueMembers = [...new Set(members)];
  const existingMembers = await User.find({ _id: { $in: uniqueMembers } }).select('_id').lean();
  if (existingMembers.length !== uniqueMembers.length) {
    throw httpError(404, 'One or more team members were not found');
  }

  try {
    return await Team.create({ name, mascot, members: uniqueMembers });
  } catch (error) {
    if (error instanceof mongoose.Error.ValidationError || error instanceof mongoose.Error.CastError) {
      throw httpError(400, error.message);
    }
    throw error;
  }
}

export async function getLeaderboard() {
  const [teams, totals] = await Promise.all([
    Team.find().lean(),
    Activity.aggregate<{ _id: mongoose.Types.ObjectId; totalPoints: number }>([
      { $group: { _id: '$team', totalPoints: { $sum: '$points' } } },
    ]),
  ]);
  const pointsByTeam = new Map(totals.map(({ _id, totalPoints }) => [_id.toString(), totalPoints]));

  return teams
    .map((team) => ({
      teamName: team.name,
      totalPoints: pointsByTeam.get(team._id.toString()) ?? 0,
    }))
    .sort((left, right) => right.totalPoints - left.totalPoints || left.teamName.localeCompare(right.teamName))
    .map((entry, index) => ({ ...entry, rank: index + 1 }));
}

export async function suggestWorkouts(userEmail: string) {
  const user = await User.findOne({ email: userEmail }).lean();
  if (!user) throw httpError(404, 'User was not found');

  const recentActivity = await Activity.findOne({ user: user._id }).sort({ occurredAt: -1 }).lean();
  const activityFocus: Record<string, string> = {
    run: 'endurance',
    cycle: 'endurance',
    walk: 'mobility',
    strength: 'strength',
  };
  const focus = recentActivity ? activityFocus[recentActivity.type] : undefined;
  const selectedFocus = focus ?? user.fitnessGoal;
  const workouts = await Workout.find({ focus: selectedFocus }).lean();

  return workouts.map((workout) => ({
    ...workout,
    reason: recentActivity
      ? `Recent ${recentActivity.type} activity suggests this ${selectedFocus} workout.`
      : `Your ${selectedFocus} goal suggests this workout.`,
  }));
}

export { User };
