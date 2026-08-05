"use client";

import { useState } from "react";
import { format, isSameDay } from "date-fns";
import { Calendar } from "@/components/ui/calendar";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dumbbell, Clock, CalendarDays, Plus } from "lucide-react";

// ---------------------------------------------------------------------------
// Local types (mirror DB schema shapes — no data fetching)
// ---------------------------------------------------------------------------

interface StubExercise {
  name: string;
  sets: number;
}

interface StubWorkout {
  id: string;
  name: string;
  loggedAt: Date;
  exercises: StubExercise[];
}

// ---------------------------------------------------------------------------
// Stub data
// ---------------------------------------------------------------------------

const today = new Date();
const yesterday = new Date(today);
yesterday.setDate(today.getDate() - 1);

const STUB_WORKOUTS: StubWorkout[] = [
  {
    id: "1",
    name: "Push Day",
    loggedAt: new Date(
      today.getFullYear(),
      today.getMonth(),
      today.getDate(),
      9,
      30
    ),
    exercises: [
      { name: "Bench Press", sets: 4 },
      { name: "Overhead Press", sets: 3 },
      { name: "Tricep Pushdown", sets: 3 },
    ],
  },
  {
    id: "2",
    name: "Accessory Work",
    loggedAt: new Date(
      today.getFullYear(),
      today.getMonth(),
      today.getDate(),
      18,
      0
    ),
    exercises: [
      { name: "Lateral Raises", sets: 4 },
      { name: "Cable Flies", sets: 3 },
    ],
  },
  {
    id: "3",
    name: "Pull Day",
    loggedAt: new Date(
      yesterday.getFullYear(),
      yesterday.getMonth(),
      yesterday.getDate(),
      10,
      15
    ),
    exercises: [
      { name: "Deadlift", sets: 3 },
      { name: "Barbell Row", sets: 4 },
      { name: "Pull-ups", sets: 3 },
      { name: "Bicep Curls", sets: 3 },
    ],
  },
];

// ---------------------------------------------------------------------------
// Sub-components
// ---------------------------------------------------------------------------

function WorkoutCard({ workout }: { workout: StubWorkout }) {
  const totalSets = workout.exercises.reduce((sum, ex) => sum + ex.sets, 0);
  const timeLabel = format(workout.loggedAt, "h:mm a");

  return (
    <Card className="ring-1 ring-foreground/10">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gray-100">
              <Dumbbell className="h-4 w-4 text-gray-600" />
            </span>
            <CardTitle className="text-base font-semibold leading-tight">
              {workout.name}
            </CardTitle>
          </div>
          <Badge variant="secondary" className="shrink-0 text-xs">
            {totalSets} sets
          </Badge>
        </div>
        <div className="flex items-center gap-1.5 pl-10 text-sm text-gray-500">
          <Clock className="h-3.5 w-3.5" />
          <span>{timeLabel}</span>
        </div>
      </CardHeader>

      <CardContent className="pt-0">
        <ul className="space-y-1.5 pl-10">
          {workout.exercises.map((ex) => (
            <li
              key={ex.name}
              className="flex items-center justify-between text-sm"
            >
              <span className="text-gray-700">{ex.name}</span>
              <span className="text-gray-400">
                {ex.sets} {ex.sets === 1 ? "set" : "sets"}
              </span>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}

function EmptyState({ dateLabel }: { dateLabel: string }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-gray-200 py-16 text-center">
      <span className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-gray-50">
        <CalendarDays className="h-7 w-7 text-gray-300" />
      </span>
      <p className="text-base font-medium text-gray-500">No workouts logged</p>
      <p className="mt-1 text-sm text-gray-400">
        Nothing recorded for {dateLabel}.
      </p>
      <p className="mt-3 flex items-center gap-1 text-sm text-gray-400">
        <Plus className="h-3.5 w-3.5" />
        Log a workout to see it here.
      </p>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------

export default function DashboardPage() {
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());

  const activeDate = selectedDate ?? new Date();

  const workoutsForDate = STUB_WORKOUTS.filter((w) =>
    isSameDay(w.loggedAt, activeDate)
  );

  const headingLabel = format(activeDate, "EEEE, do MMM yyyy");
  const shortLabel = format(activeDate, "do MMM yyyy");

  return (
    <main className="flex-1 bg-white text-gray-900">
      <div className="mx-auto max-w-6xl px-6 py-8">
        {/* Page title */}
        <h1 className="mb-6 text-2xl font-bold tracking-tight text-gray-900">
          Dashboard
        </h1>

        <div className="flex flex-col gap-8 lg:flex-row lg:items-start">
          {/* ----------------------------------------------------------------
              Left panel — Calendar
          ---------------------------------------------------------------- */}
          <aside className="flex flex-col items-start gap-3">
            <p className="text-xs font-medium uppercase tracking-widest text-gray-400">
              Select date
            </p>
            <div className="rounded-xl border border-gray-100 bg-gray-50 p-3 shadow-sm">
              <Calendar
                mode="single"
                selected={activeDate}
                onSelect={(date) => {
                  if (date) setSelectedDate(date);
                }}
              />

            </div>
            <p className="text-sm text-gray-500">
              Viewing:{" "}
              <span className="font-medium text-gray-700">{shortLabel}</span>
            </p>
          </aside>

          {/* ----------------------------------------------------------------
              Right panel — Workout list
          ---------------------------------------------------------------- */}
          <section className="flex-1 min-w-0">
            {/* Section header */}
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold text-gray-900">
                  {headingLabel}
                </h2>
                <p className="text-sm text-gray-500">
                  {workoutsForDate.length === 0
                    ? "No workouts"
                    : workoutsForDate.length === 1
                    ? "1 workout"
                    : `${workoutsForDate.length} workouts`}{" "}
                  logged
                </p>
              </div>
              {workoutsForDate.length > 0 && (
                <Badge variant="outline" className="text-xs">
                  {workoutsForDate.reduce(
                    (sum, w) =>
                      sum + w.exercises.reduce((s, ex) => s + ex.sets, 0),
                    0
                  )}{" "}
                  total sets
                </Badge>
              )}
            </div>

            {/* Workout cards or empty state */}
            {workoutsForDate.length > 0 ? (
              <div className="flex flex-col gap-4">
                {workoutsForDate.map((workout) => (
                  <WorkoutCard key={workout.id} workout={workout} />
                ))}
              </div>
            ) : (
              <EmptyState dateLabel={shortLabel} />
            )}
          </section>
        </div>
      </div>
    </main>
  );
}
