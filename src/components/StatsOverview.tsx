"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { User, WorkoutLog, WeightLog } from "@prisma/client";

interface StatsOverviewProps {
    user: User & { workoutLogs: WorkoutLog[]; weightLogs: WeightLog[] };
}

export function StatsOverview({ user }: StatsOverviewProps) {
    /* Calculate Stats */
    const workouts = user.workoutLogs;
    const currentMonth = new Date().getMonth();
    const workoutsThisMonth = workouts.filter(w => new Date(w.date).getMonth() === currentMonth).length;

    // Logic: Iterate back. 
    // If today is done, start count 1, check yesterday.
    // If today not done, check yesterday. If yesterday done, start count.
    // This is tricky without filling gaps. 
    // Simplified: Sequential days.

    // Let's just show Total Workouts for now to simple reliable stat
    // And maybe "Workouts This Month"

    return (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Total Workouts</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">{workouts.length}</div>
                </CardContent>
            </Card>

            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">This Month</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">{workoutsThisMonth}</div>
                </CardContent>
            </Card>

            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Current Weight</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">
                        {user.weightLogs.length > 0
                            ? `${user.weightLogs[user.weightLogs.length - 1].weight} kg`
                            : "N/A"}
                    </div>
                    <p className="text-xs text-muted-foreground">
                        Ref: {user.referenceWeight} kg
                    </p>
                </CardContent>
            </Card>
        </div>
    );
}
