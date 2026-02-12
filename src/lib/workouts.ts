export type Exercise = {
    name: string;
    sets: number;
    reps: number | string;
};

export type WorkoutPlan = {
    type: string;
    exercises: Exercise[];
};

const PUSH_DAY: WorkoutPlan = {
    type: "Push Day",
    exercises: [
        { name: "Dumbbell Bench Press", sets: 4, reps: 10 },
        { name: "Seated Shoulder Press", sets: 3, reps: 12 },
        { name: "Dumbbell Lateral Raises", sets: 3, reps: 15 },
        { name: "Overhead Triceps Extension", sets: 3, reps: 12 },
        { name: "Air Bike (Moderate)", sets: 1, reps: "5 min" },
    ],
};

const PULL_DAY: WorkoutPlan = {
    type: "Pull Day",
    exercises: [
        { name: "One-arm Dumbbell Rows", sets: 4, reps: "10 (each)" },
        { name: "Dumbbell Romanian Deadlift", sets: 3, reps: 12 },
        { name: "Rear Delt Raises", sets: 3, reps: 15 },
        { name: "Dumbbell Hammer Curls", sets: 3, reps: 12 },
        { name: "Air Bike Intervals", sets: 5, reps: "30 sec sprint" },
    ],
};

const LEG_DAY: WorkoutPlan = {
    type: "Leg Day",
    exercises: [
        { name: "Goblet Squats", sets: 4, reps: 12 },
        { name: "Bulgarian Split Squats", sets: 3, reps: "10 (each)" },
        { name: "Dumbbell Romanian Deadlift", sets: 3, reps: 12 },
        { name: "Calf Raises (Holding DBs)", sets: 4, reps: 15 },
        { name: "Air Bike Cooldown", sets: 1, reps: "5 min" },
    ],
};

const CONDITIONING_DAY: WorkoutPlan = {
    type: "Conditioning Day",
    exercises: [
        { name: "Circuit (Kettlebell Swings, Pushups, Air Bike, Thrusters, Plank)", sets: 4, reps: "1 Round" },
    ],
};

const FULL_BODY: WorkoutPlan = {
    type: "Full Body",
    exercises: [
        { name: "Dumbbell Bench Press", sets: 3, reps: 10 },
        { name: "Goblet Squats", sets: 3, reps: 12 },
        { name: "One-arm Rows", sets: 3, reps: "10 (each)" },
        { name: "Shoulder Press", sets: 3, reps: 12 },
        { name: "Air Bike", sets: 1, reps: "8 min steady" },
    ],
};

const WORKOUT_ROTATION = [PUSH_DAY, PULL_DAY, LEG_DAY, CONDITIONING_DAY, FULL_BODY];

export function getWorkoutForDate(date: Date, accountCreatedAt: Date): WorkoutPlan {
    // Normalize dates to midnight to avoid time discrepancies
    const start = new Date(accountCreatedAt);
    start.setHours(0, 0, 0, 0);

    const current = new Date(date);
    current.setHours(0, 0, 0, 0);

    const diffTime = Math.abs(current.getTime() - start.getTime());
    // Using Math.floor to be safe for same day
    const daysPassed = Math.floor(diffTime / (1000 * 60 * 60 * 24));

    const index = daysPassed % 5;
    return WORKOUT_ROTATION[index];
}
