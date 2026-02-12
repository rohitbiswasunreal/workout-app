"use client";

import { logout } from "@/app/actions";
import { Button } from "@/components/ui/button";

export function DashboardHeader() {
    return (
        <header className="border-b bg-card">
            <div className="container mx-auto flex h-16 items-center justify-between px-4">
                <h1 className="text-xl font-bold tracking-tight">Workout Tracker</h1>
                <form action={logout}>
                    <Button variant="ghost" size="sm">
                        Logout
                    </Button>
                </form>
            </div>
        </header>
    );
}
