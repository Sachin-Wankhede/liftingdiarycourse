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
import { Clock, CalendarDays, Plus, Dumbbell } from "lucide-react";
import type { WorkoutRow } from "@/data/workouts";

function getDuration(startedAt: Date, completedAt: Date | null): string | null {
  if (!completedAt) return null;
  const mins = Math.round(
    (completedAt.getTime() - startedAt.getTime()) / 60_000
  );
  if (mins < 60) return `${mins}m`;
  return `${Math.floor(mins / 60)}h ${mins % 60}m`;
}

function WorkoutCard({ workout }: { workout: WorkoutRow }) {
  const duration = getDuration(workout.startedAt, workout.completedAt);
  const isCompleted = workout.completedAt !== null;

  return (
    <Card>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base">{workout.name}</CardTitle>
          <Badge variant={isCompleted ? "default" : "secondary"}>
            {isCompleted ? "Completed" : "In Progress"}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="flex flex-wrap gap-4 text-sm text-muted-foreground">
        <span className="flex items-center gap-1">
          <CalendarDays className="h-4 w-4" />
          {format(workout.startedAt, "PPP p")}
        </span>
        {duration && (
          <span className="flex items-center gap-1">
            <Clock className="h-4 w-4" />
            {duration}
          </span>
        )}
      </CardContent>
    </Card>
  );
}

function EmptyState({
  dateLabel,
  onNewWorkout,
}: {
  dateLabel: string;
  onNewWorkout: () => void;
}) {
  return (
    <div className="mx-auto flex w-fit flex-col items-center justify-center rounded-2xl border-2 border-dashed border-muted-foreground/25 bg-muted/20 px-8 py-16 text-center">
      <Dumbbell className="mb-4 h-12 w-12 text-muted-foreground/40" />
      <p className="text-xl font-semibold text-foreground">
        No workouts on {dateLabel}
      </p>
      <p className="mt-1 text-sm text-muted-foreground">
        Log your first workout for this day
      </p>
      <button
        onClick={onNewWorkout}
        className="mt-6 flex items-center gap-2 rounded-md bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
      >
        <Plus className="h-4 w-4" />
        New Workout
      </button>
    </div>
  );
}

export default function DashboardClient({
  workouts,
}: {
  workouts: WorkoutRow[];
}) {
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());

  const workoutDates = workouts.map((w) => w.startedAt);
  const workoutsForDate = workouts.filter((w) =>
    isSameDay(w.startedAt, selectedDate)
  );

  const shortLabel = format(selectedDate, "PPP");

  return (
    <main className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Workout Dashboard</h1>
      </div>

      {/* Two-column layout */}
      <div className="grid gap-8 lg:grid-cols-[auto_1fr]">
        {/* Calendar */}
        <div>
          <Calendar
            mode="single"
            selected={selectedDate}
            onSelect={(date) => date && setSelectedDate(date)}
            modifiers={{ hasWorkout: workoutDates }}
            modifiersClassNames={{
              hasWorkout:
                "after:absolute after:bottom-1 after:left-1/2 after:-translate-x-1/2 after:h-1 after:w-1 after:rounded-full after:bg-primary relative",
            }}
          />
        </div>

        {/* Workout list */}
        <section>
          <h2 className="mb-4 text-xl font-semibold">{shortLabel}</h2>
          {workoutsForDate.length > 0 ? (
            <div className="flex flex-col gap-4">
              {workoutsForDate.map((workout) => (
                <WorkoutCard key={workout.id} workout={workout} />
              ))}
            </div>
          ) : (
            <EmptyState dateLabel={shortLabel} onNewWorkout={() => {}} />
          )}
        </section>
      </div>
    </main>
  );
}