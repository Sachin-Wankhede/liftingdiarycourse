import {
  pgTable,
  uuid,
  text,
  integer,
  numeric,
  timestamp,
  index,
} from 'drizzle-orm/pg-core';
import { defineRelations } from 'drizzle-orm';

// ---------------------------------------------------------------------------
// workouts
// One row per workout session (e.g. "Push Day - 2025-07-10")
// ---------------------------------------------------------------------------
export const workouts = pgTable(
  'workouts',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    /** Clerk / auth user ID */
    userId: text('user_id').notNull(),
    name: text('name').notNull(),
    startedAt: timestamp('started_at', { withTimezone: true }).notNull(),
    completedAt: timestamp('completed_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (t) => [index('workouts_user_id_idx').on(t.userId)],
);

// ---------------------------------------------------------------------------
// exercises  (catalogue / reference table)
// A named movement, e.g. "Bench Press". Shared across all workouts.
// ---------------------------------------------------------------------------
export const exercises = pgTable('exercises', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: text('name').notNull().unique(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
});

// ---------------------------------------------------------------------------
// workout_exercises
// Junction: one exercise instance inside a specific workout.
// `order` lets the UI replay the workout in sequence.
// ---------------------------------------------------------------------------
export const workoutExercises = pgTable(
  'workout_exercises',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    workoutId: uuid('workout_id')
      .notNull()
      .references(() => workouts.id, { onDelete: 'cascade' }),
    exerciseId: uuid('exercise_id')
      .notNull()
      .references(() => exercises.id, { onDelete: 'restrict' }),
    order: integer('order').notNull().default(0),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index('we_workout_id_idx').on(t.workoutId),
    index('we_exercise_id_idx').on(t.exerciseId),
  ],
);

// ---------------------------------------------------------------------------
// sets
// One row per set performed inside a workout_exercise instance.
// ---------------------------------------------------------------------------
export const sets = pgTable(
  'sets',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    workoutExerciseId: uuid('workout_exercise_id')
      .notNull()
      .references(() => workoutExercises.id, { onDelete: 'cascade' }),
    setNumber: integer('set_number').notNull(),
    reps: integer('reps'),
    weight: numeric('weight', { precision: 10, scale: 2 }),
    notes: text('notes'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index('sets_workout_exercise_id_idx').on(t.workoutExerciseId)],
);

// ---------------------------------------------------------------------------
// Relations  (Drizzle v1 relational query builder)
// ---------------------------------------------------------------------------
export const appRelations = defineRelations(
  { workouts, exercises, workoutExercises, sets },
  (r) => ({
    workouts: {
      workoutExercises: r.many.workoutExercises(),
    },
    exercises: {
      workoutExercises: r.many.workoutExercises(),
    },
    workoutExercises: {
      workout: r.one.workouts({
        from: r.workoutExercises.workoutId,
        to: r.workouts.id,
      }),
      exercise: r.one.exercises({
        from: r.workoutExercises.exerciseId,
        to: r.exercises.id,
      }),
      sets: r.many.sets(),
    },
    sets: {
      workoutExercise: r.one.workoutExercises({
        from: r.sets.workoutExerciseId,
        to: r.workoutExercises.id,
      }),
    },
  }),
);