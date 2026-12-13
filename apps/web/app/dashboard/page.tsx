import type { Metadata } from "next";
import { DashboardView } from "../../components/dashboard";
import { requireUser } from "../../lib/require-user";

export const metadata: Metadata = {
    title: "Studio Workspace | Aakaar",
    description: "Manage your recorded podcast episodes and studio media.",
};

export default async function DashboardPage() {
    const user = await requireUser("/dashboard");
    return (
        <DashboardView
            userName={user.name ?? "Alex"}
        />)
}
