"use server";

import { db } from "@/lib/db";
import { createSession, deleteSession, hashPassword, verifyPassword } from "@/lib/auth";
import { redirect } from "next/navigation";
import { z } from "zod";

const authSchema = z.object({
    username: z.string().min(3, "Username must be at least 3 characters"),
    password: z.string().min(6, "Password must be at least 6 characters"),
});

export async function register(prevState: unknown, formData: FormData) {
    const result = authSchema.safeParse(Object.fromEntries(formData));

    if (!result.success) {
        return { error: result.error.issues[0].message };
    }

    const { username, password } = result.data;

    const existingUser = await db.user.findUnique({
        where: { username },
    });

    if (existingUser) {
        return { error: "Username already taken" };
    }

    const passwordHash = await hashPassword(password);

    const user = await db.user.create({
        data: {
            username,
            passwordHash,
        },
    });

    await createSession(user.id);
    redirect("/");
}

export async function login(prevState: unknown, formData: FormData) {
    const result = authSchema.safeParse(Object.fromEntries(formData));

    if (!result.success) {
        return { error: "Invalid username or password" };
    }

    const { username, password } = result.data;

    const user = await db.user.findUnique({
        where: { username },
    });

    if (!user || !(await verifyPassword(password, user.passwordHash))) {
        return { error: "Invalid username or password" };
    }

    await createSession(user.id);
    redirect("/");
}

export async function logout() {
    await deleteSession();
    redirect("/login");
}

export async function updateReferenceWeight(prevState: unknown, formData: FormData) {
    // Note: getSession is strictly cached in React, so cleaner to pass userId or use auth check inside.
    // Actually, let's use a helper or just re-verify session in action for security.

    // Re-validating session inside action for security
    // We can't easily reuse getSession if it uses cookies() and we are in an action, 
    // but we can just use our verify logic.
    // Ideally, authenticated actions wrapper.

    // For simplicity:
    const cookieStore = await import("next/headers").then(m => m.cookies());
    const sessionId = cookieStore.get("workout_session")?.value;
    if (!sessionId) return { error: "Unauthorized" };

    const currentSession = await db.session.findUnique({ where: { id: sessionId } });
    if (!currentSession || currentSession.expiresAt < new Date()) return { error: "Unauthorized" };

    const weight = parseFloat(formData.get("weight") as string);
    if (isNaN(weight) || weight <= 0) return { error: "Invalid weight" };

    await db.user.update({
        where: { id: currentSession.userId },
        data: { referenceWeight: weight }
    });

    // Also log as first weight entry
    await db.weightLog.create({
        data: {
            userId: currentSession.userId,
            weight,
            date: new Date()
        }
    });

    redirect("/");
}

export async function logWorkout(date: Date, type: string) {
    const cookieStore = await import("next/headers").then(m => m.cookies());
    const sessionId = cookieStore.get("workout_session")?.value;
    if (!sessionId) return { error: "Unauthorized" };

    const currentSession = await db.session.findUnique({ where: { id: sessionId } });
    if (!currentSession || currentSession.expiresAt < new Date()) return { error: "Unauthorized" };

    // Check if already logged
    const existing = await db.workoutLog.findFirst({
        where: {
            userId: currentSession.userId,
            date: date
        }
    });

    if (existing) return { error: "Already logged" };

    await db.workoutLog.create({
        data: {
            userId: currentSession.userId,
            date: date,
            workoutType: type,
            completed: true
        }
    });

    import("next/cache").then(m => m.revalidatePath("/"));
}

export async function logWeight(formData: FormData) {
    const cookieStore = await import("next/headers").then(m => m.cookies());
    const sessionId = cookieStore.get("workout_session")?.value;
    if (!sessionId) return { error: "Unauthorized" };

    const currentSession = await db.session.findUnique({ where: { id: sessionId } });
    if (!currentSession || currentSession.expiresAt < new Date()) return { error: "Unauthorized" };

    const weight = parseFloat(formData.get("weight") as string);
    if (isNaN(weight) || weight <= 0) return { error: "Invalid weight" };

    await db.weightLog.create({
        data: {
            userId: currentSession.userId,
            date: new Date(),
            weight
        }
    });

    import("next/cache").then(m => m.revalidatePath("/"));
}
