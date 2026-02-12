import { getSession } from "@/lib/auth";
import { getWorkoutForDate } from "@/lib/workouts";
import { db } from "@/lib/db";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { redirect } from "next/navigation";
import { OnboardingForm } from "@/components/OnboardingForm";
import { WorkoutView } from "@/components/WorkoutView";
import { StatsOverview } from "@/components/StatsOverview";
import { WeightChart } from "@/components/WeightChart";
import { CalendarView } from "@/components/CalendarView";

export default async function DashboardPage() {
    const session = await getSession();
    if (!session) redirect("/login");

    const user = await db.user.findUnique({
        where: { id: session.userId },
        include: {
            workoutLogs: {
                orderBy: { date: 'desc' },
                take: 30
            },
            weightLogs: {
                orderBy: { date: 'asc' }
            }
        }
    });

    if (!user) redirect("/login");

    // Onboarding Logic
    if (user.referenceWeight === null) {
        return (
            <div className="max-w-md mx-auto mt-20">
                <Card>
                    <CardHeader>
                        <CardTitle>Welcome!</CardTitle>
                        <CardDescription>To get started, please enter your current weight.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <OnboardingForm />
                    </CardContent>
                </Card>
            </div>
        );
    }

    const workout = getWorkoutForDate(new Date(), user.createdAt);

    // Check if today is completed
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const completedToday = user.workoutLogs.some((log: any) => {
        const logDate = new Date(log.date);
        logDate.setHours(0, 0, 0, 0);
        return logDate.getTime() === today.getTime();
    });

    return (
        <div className="grid gap-6 md:grid-cols-1 lg:grid-cols-3">
            {/* Top Section: Stats - Spans full width on mobile, 3 cols on large */}
            <div className="lg:col-span-3">
                <StatsOverview user={user} />
            </div>

            {/* Middle Section: Workout Plan + Calendar */}
            <div className="lg:col-span-2 space-y-6">
                <WorkoutView workout={workout} completed={completedToday} />
                <CalendarView
                    workoutLogs={user.workoutLogs}
                    weightLogs={user.weightLogs}
                    accountCreatedAt={user.createdAt}
                />
            </div>

            {/* Bottom Logic / Right Column: Weight Chart */}
            <div className="lg:col-span-1">
                <WeightChart data={user.weightLogs} referenceWeight={user.referenceWeight} />
            </div>
        </div>
    );
}
