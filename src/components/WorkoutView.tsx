"use client";

import { WorkoutPlan } from "@/lib/workouts";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { logWorkout } from "@/app/actions";
import { useTransition } from "react";
import { CheckCircle2 } from "lucide-react";

interface WorkoutViewProps {
    workout: WorkoutPlan;
    completed: boolean;
}

export function WorkoutView({ workout, completed }: WorkoutViewProps) {
    const [isPending, startTransition] = useTransition();

    const handleComplete = () => {
        startTransition(async () => {
            await logWorkout(new Date(), workout.type);
        });
    };

    return (
        <Card className="flex flex-col h-full">
            <CardHeader>
                <CardTitle className="flex justify-between items-center bg-gray-600">
                    <span>Today: {workout.type}</span>
                    {completed && <CheckCircle2 className="text-green-500 w-6 h-6" />}
                </CardTitle>
            </CardHeader>
            <CardContent className="flex-1 space-y-4">
                {workout.exercises.map((ex, i) => (
                    <div key={i} className="flex justify-between items-center border-b border-border pb-2 last:border-0">
                        <div>
                            <p className="font-medium">{ex.name}</p>
                            <p className="text-sm text-muted-foreground">{ex.sets} sets × {ex.reps}</p>
                        </div>
                    </div>
                ))}
            </CardContent>
            <CardFooter>
                <Button
                    className="w-full"
                    onClick={handleComplete}
                    disabled={completed || isPending}
                    variant={completed ? "secondary" : "default"}
                >
                    {completed ? "Completed" : isPending ? "Saving..." : "Mark Today Completed"}
                </Button>
            </CardFooter>
        </Card>
    );
}
