import { auth } from '@clerk/nextjs/server';
import { db } from '@/db';
import { workouts } from '@/db/schema';
import { eq, desc } from 'drizzle-orm';

export type WorkoutRow = typeof workouts.$inferSelect;

export async function getWorkoutsForUser(): Promise<WorkoutRow[]> {
  const { userId } = await auth();

  if (!userId) return [];

  return db
    .select()
    .from(workouts)
    .where(eq(workouts.userId, userId))
    .orderBy(desc(workouts.startedAt));
}