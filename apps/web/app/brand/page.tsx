import type { Metadata } from "next";
import { BrandKitView } from "../../components/brand";
import { requireUser } from "../../lib/require-user";

export const metadata: Metadata = {
    title: "Brand Kit | Aakaar",
    description:
        "Save typography, watermark logo, and caption presets across your studio recordings.",
};

export default async function BrandKitPage() {
    await requireUser("/brand");
    return <BrandKitView />;
}
