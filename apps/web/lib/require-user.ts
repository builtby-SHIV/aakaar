import "server-only";
import { notFound, redirect } from "next/navigation";
import { auth } from "../app/auth";
import { hasProjectAccess } from "../trpc/routers/assertproject-access";

/** For pages: sends signed-out visitors to the login page, and back here afterwards. */
export async function requireUser(returnTo: string) {
    const session = await auth();
    if (!session?.user?.id)
        redirect(`/login?callbackUrl=${encodeURIComponent(returnTo)}`);
    return session.user;
}

/** Like requireUser, and hides other people's projects. Ids such as "demo" aren't projects. */
export async function requireProjectPage(id: string, returnTo: string) {
    const user = await requireUser(returnTo);
    if (/^\d{1,9}$/.test(id) && !(await hasProjectAccess(Number(id), user.id!)))
        notFound();
}
