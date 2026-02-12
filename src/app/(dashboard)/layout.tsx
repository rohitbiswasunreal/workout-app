import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { DashboardHeader } from "@/components/DashboardHeader";

export default async function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const session = await getSession();

    if (!session) {
        redirect("/login");
    }

    return (
        <div className="min-h-screen bg-background text-foreground">
            <DashboardHeader />
            <main className="container mx-auto p-4 space-y-6">
                {children}
            </main>
        </div>
    );
}
