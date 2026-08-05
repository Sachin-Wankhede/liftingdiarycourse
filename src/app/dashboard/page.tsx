import { getWorkoutsForUser } from '@/data/workouts';
import DashboardClient from './dashboard-client';

export default async function DashboardPage() {
  const workouts = await getWorkoutsForUser();

  return <DashboardClient workouts={workouts} />;
}
