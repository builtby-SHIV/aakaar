'use server';

import { signIn, signOut } from "../auth";
import { safeCallbackUrl } from "../../lib/callback-url";

export async function googleLogIn (formData: FormData) {
    const action = formData.get('action');
    if (action === 'google')
        await signIn('google', {redirectTo: safeCallbackUrl(formData.get('callbackUrl'))});
}

export async function googleLogOut (formData: FormData) {
    const action = formData.get('action');
    if (typeof action === 'string')
        await signOut({redirectTo: '/'});
}
