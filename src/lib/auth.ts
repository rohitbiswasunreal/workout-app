import { db } from "./db";
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { cache } from "react";

const SESSION_COOKIE_NAME = "workout_session";
const SESSION_DURATION_MS = 1000 * 60 * 60 * 24 * 30; // 30 days

export async function hashPassword(password: string): Promise<string> {
    return await bcrypt.hash(password, 10);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
    return await bcrypt.compare(password, hash);
}

export async function createSession(userId: string) {
    const expiresAt = new Date(Date.now() + SESSION_DURATION_MS);

    const session = await db.session.create({
        data: {
            userId,
            expiresAt,
        },
    });

    const cookieStore = await cookies();
    cookieStore.set(SESSION_COOKIE_NAME, session.id, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        expires: expiresAt,
        path: "/",
    });

    return session;
}

export async function deleteSession() {
    const cookieStore = await cookies();
    const sessionId = cookieStore.get(SESSION_COOKIE_NAME)?.value;

    if (sessionId) {
        await db.session.deleteMany({
            where: { id: sessionId },
        });
    }

    cookieStore.delete(SESSION_COOKIE_NAME);
}

export const getSession = cache(async () => {
    const cookieStore = await cookies();
    const sessionId = cookieStore.get(SESSION_COOKIE_NAME)?.value;

    if (!sessionId) return null;

    const session = await db.session.findUnique({
        where: { id: sessionId },
        include: { user: true },
    });

    if (!session || session.expiresAt < new Date()) {
        return null;
    }

    return session;
});
