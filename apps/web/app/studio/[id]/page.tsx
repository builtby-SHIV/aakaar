import { StudioView } from "../../../components/studio";
import { requireProjectPage } from "../../../lib/require-user";

export default async function StudioPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const resolvedParams = await params;
  const roomId = resolvedParams?.id || "ep-14";
  await requireProjectPage(roomId, `/studio/${roomId}`);

  return <StudioView roomId={roomId} />;
}
