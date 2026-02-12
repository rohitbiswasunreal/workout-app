"use client";

import { useState } from "react";
import { format, startOfMonth, endOfMonth, startOfWeek, endOfWeek, eachDayOfInterval, isSameMonth, isSameDay, addMonths, subMonths } from "date-fns";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight, Dumbbell, Weight } from "lucide-react";
import { WorkoutLog, WeightLog } from "@prisma/client";
import { getWorkoutForDate } from "@/lib/workouts"; // We might need this to show "Workout type" in modal
// Note: We need accCreatedAt to calculate workout type. 
// We should probably pass the user's creation date to this component.

interface CalendarViewProps {
    workoutLogs: WorkoutLog[];
    weightLogs: WeightLog[];
    accountCreatedAt: Date;
}

export function CalendarView({ workoutLogs, weightLogs, accountCreatedAt }: CalendarViewProps) {
    const [currentDate, setCurrentDate] = useState(new Date());
    const [selectedDate, setSelectedDate] = useState<Date | null>(null);

    const monthStart = startOfMonth(currentDate);
    const monthEnd = endOfMonth(monthStart);
    const startDate = startOfWeek(monthStart);
    const endDate = endOfWeek(monthEnd);

    const calendarDays = eachDayOfInterval({ start: startDate, end: endDate });

    const nextMonth = () => setCurrentDate(addMonths(currentDate, 1));
    const prevMonth = () => setCurrentDate(subMonths(currentDate, 1));

    // Determine status for a day
    const getDayStatus = (day: Date) => {
        const workout = workoutLogs.find(l => isSameDay(new Date(l.date), day));
        const weight = weightLogs.find(l => isSameDay(new Date(l.date), day));

        // Logic: Green if workout completed. Red if skipped? 
        // "Red -> Skipped workout". How do we know if skipped?
        // If it's in the past and no workout log? 
        // Or if there is a log saying "skipped"? Our model has `completed` boolean.
        // If `completed` is true -> Green.
        // If we want to show 'Red' for missed days in the past:
        const isPast = day < new Date(new Date().setHours(0, 0, 0, 0));

        let status = "bg-secondary"; // Default/Rest?
        if (workout?.completed) {
            status = "bg-green-500/20 text-green-500 border-green-500/50";
        } else if (isPast && !workout) {
            // Logic for "Skipped" vs "Rest day".
            // Requirement: "Grey -> Rest day (optional logic)".
            // Let's check if the scheduled workout for that day was a rest day?
            // Our rotation doesn't have explicit rest days, it's 5-day rotation.
            // So technically everyday is a workout day.
            status = "bg-red-500/20 text-red-500 border-red-500/50";
        }

        return { status, workout, weight };
    };

    return (
        <Card className="h-full">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
                <CardTitle className="text-lg font-bold">
                    {format(currentDate, "MMMM yyyy")}
                </CardTitle>
                <div className="flex gap-1">
                    <Button variant="outline" size="icon" onClick={prevMonth}>
                        <ChevronLeft className="h-4 w-4" />
                    </Button>
                    <Button variant="outline" size="icon" onClick={nextMonth}>
                        <ChevronRight className="h-4 w-4" />
                    </Button>
                </div>
            </CardHeader>
            <CardContent>
                <div className="grid grid-cols-7 gap-1 text-center text-xs text-muted-foreground mb-2">
                    {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(day => (
                        <div key={day}>{day}</div>
                    ))}
                </div>
                <div className="grid grid-cols-7 gap-1">
                    {calendarDays.map((day, i) => {
                        const { status, workout, weight } = getDayStatus(day);
                        const isCurrentMonth = isSameMonth(day, monthStart);

                        return (
                            <div
                                key={i}
                                onClick={() => setSelectedDate(day)}
                                className={`
                  aspect-square p-1 border rounded-md cursor-pointer transition-colors relative
                  flex flex-col items-center justify-start pt-2
                  ${isCurrentMonth ? "opacity-100" : "opacity-30"}
                  ${status}
                  hover:bg-accent
                `}
                            >
                                <span className="text-xs font-medium">{format(day, "d")}</span>

                                <div className="flex gap-1 mt-1">
                                    {workout?.completed && <div className="w-1.5 h-1.5 rounded-full bg-green-500" />}
                                    {weight && <div className="w-1.5 h-1.5 rounded-full bg-blue-500" />}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </CardContent>

            {/* Simple Modal Overlay */}
            {selectedDate && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={() => setSelectedDate(null)}>
                    <div className="bg-card text-card-foreground p-6 rounded-lg shadow-lg max-w-sm w-full space-y-4 border" onClick={e => e.stopPropagation()}>
                        <h3 className="text-lg font-bold">{format(selectedDate, "EEEE, MMMM d")}</h3>

                        <div className="space-y-2">
                            <div className="flex justify-between items-center border-b pb-2">
                                <span className="text-sm font-medium">Scheduled:</span>
                                <span className="text-sm text-muted-foreground">{getWorkoutForDate(selectedDate, accountCreatedAt).type}</span>
                            </div>

                            <div className="flex justify-between items-center border-b pb-2">
                                <span className="text-sm font-medium">Status:</span>
                                {getDayStatus(selectedDate).workout?.completed ? (
                                    <span className="text-green-500 font-bold flex items-center gap-1"><Dumbbell className="w-3 h-3" /> Completed</span>
                                ) : (
                                    selectedDate < new Date(new Date().setHours(0, 0, 0, 0)) ?
                                        <span className="text-red-500 font-bold">Skipped</span> :
                                        <span className="text-muted-foreground">Pending</span>
                                )}
                            </div>

                            {getDayStatus(selectedDate).weight && (
                                <div className="flex justify-between items-center border-b pb-2">
                                    <span className="text-sm font-medium">Weight:</span>
                                    <span className="text-blue-500 font-bold flex items-center gap-1">
                                        <Weight className="w-3 h-3" />
                                        {getDayStatus(selectedDate).weight?.weight} kg
                                    </span>
                                </div>
                            )}
                        </div>

                        <Button className="w-full" onClick={() => setSelectedDate(null)}>Close</Button>
                    </div>
                </div>
            )}
        </Card>
    );
}
