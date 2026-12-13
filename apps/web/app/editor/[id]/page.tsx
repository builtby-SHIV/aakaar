import { EditorView } from "../../../components/editor";
import { requireProjectPage } from "../../../lib/require-user";

export default async function EditorPage({
    params,
}: {
    params: Promise<{ id: string }>;
}) {
    const resolvedParams = await params;
    const projectId = resolvedParams?.id || "ep-14";
    await requireProjectPage(projectId, `/editor/${projectId}`);
    return <EditorView projectId={projectId} />;
}
