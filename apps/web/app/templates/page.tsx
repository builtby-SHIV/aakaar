import type { Metadata } from "next";
import { TemplatesView } from "../../components/templates";
import { requireUser } from "../../lib/require-user";

export const metadata: Metadata = {
    title: "Layout Templates | Aakaar",
    description:
        "Pre-configured multitrack layouts, caption placements, and export formats designed for modern creators.",
};

export default async function TemplatesPage() {
    await requireUser("/templates");
    return <TemplatesView />;
}
