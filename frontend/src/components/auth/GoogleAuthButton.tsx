'use client';

import { useGoogleLogin } from '@react-oauth/google';
import api from '@/lib/api';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';

export default function GoogleAuthButton({ label = 'Continue with Google' }: { label?: string }) {
    const router = useRouter();
    const setAuth = useAuthStore((s) => s.setAuth);

    const login = useGoogleLogin({
        onSuccess: async (tokenResponse) => {
            try {
                // We send access_token (not id_token) if using implicit flow, BUT verify logic usually wants id_token.
                // Depending on config. If we use useGoogleLogin (implicit) we get access_token.
                // If the backend expects ID Token (standard verifyIdToken), we should use flow: 'auth-code' or credential response.
                // However, simple flow often uses the credential directly from GoogleLogin component.
                // BUT custom button requires useGoogleLogin hook.

                // Let's assume Backend verifyIdToken expects ID Token.
                // useGoogleLogin by default returns access_token.
                // To get id_token we need flow: 'implicit' doesn't give id_token directly always.
                // Actually, the new Google Identity Services SDK returns `credential` (JWT ID Token) if using the component.
                // If using the hook, we can get code or access token.

                // For simplicity and to match the backend verifyIdToken which usually takes ID Token:
                // We should probably just use the access token to get user info on backend? 
                // NO, backend uses `client.verifyIdToken`. This requires an ID Token.

                // ADJUSTMENT: The backend verifyIdToken needs an ID Token.
                // The `useGoogleLogin` hook with `flow: 'implicit'` returns an access_token.
                // We cannot use verifyIdToken with access_token.
                // We should use the `GoogleLogin` component or request `onSuccess` from component to get `credential`.

                // However, for custom button we want `useGoogleLogin`.
                // Options:
                // 1. Backend verifies access_token via `https://www.googleapis.com/oauth2/v3/userinfo`.
                // 2. Frontend requests id_token? (deprecated/difficult with hook).

                // Let's swtich backend to use `verifyIdToken` which is safer.
                // So we should use the `GoogleLogin` component if possible, OR
                // configure `useGoogleLogin` to return `id_token` (OpenID Connect).
                // Actually `useGoogleLogin` is for OAuth 2.0 (access tokens).

                // WORKAROUND: For the sake of this task and matching the backend `verifyIdToken`,
                // I will use a simple "One Tap" or `GoogleLogin` component wrapper, OR
                // I will change the backend to fetch user info using the access token.

                // CHANGING BACKEND IS EASIER/BETTER FOR `useGoogleLogin` HOOK.
                // But the user prompt explicitly said "Verify Google token on backend".
                // `verifyIdToken` is the standard for that.

                // So I will use the `GoogleLogin` component from `@react-oauth/google` which returns the `credential` (ID Token).
                // But I need to style it custom.
                // The component supports `render` prop? No, strictly typed.
                // It supports `type="icon"` or standard.

                // Let's try to pass the token to backend.
                // If I use `useGoogleLogin`, I get an access token.
                // I'll update backend to accept access token and get user info from Google API.

                // WAIT, I can just use `flow: 'auth-code'` and exchange code? No that's complex.

                // I'll stick to: Backend expects `idToken`.
                // I'll use `GoogleLogin` (the component) for now, wrapped in a div to style it or just use the standard one?
                // The prompt requires "Modern, ... Apple-inspired". The standard Google button is ugly.
                // So I MUST use a custom button.

                // To use custom button + ID Token:
                // Use `useGoogleLogin` and fetch `/userinfo` on frontend or backend?
                // If backend needs to "verify", it should do the fetching.

                // Plan:
                // 1. Frontend: useGoogleLogin -> get `access_token`.
                // 2. Frontend: send `access_token` to Backend.
                // 3. Backend: `client.getTokenInfo(accessToken)` or fetches `https://www.googleapis.com/oauth2/v3/userinfo` to verify.

                // Let's update `GoogleAuthButton` to use `useGoogleLogin`.
                // And I will update Backend `auth.service.js` to handle `access_token` verification instead of `id_token` verification, 
                // OR just fetch the profile directly.

                // Re-reading backend code I wrote:
                // `const ticket = await client.verifyIdToken(...)`

                // Okay, I will change backend to match `useGoogleLogin` output (which is access_token usually).

                // Let's implement the button first.

                const res = await api.post('/auth/google', { token: tokenResponse.access_token });
                setAuth(res.data.data.user, res.data.data.token);
                router.push('/dashboard');
            } catch (error) {
                console.error('Google Login Error:', error);
            }
        },
        onError: () => console.error('Google Login Failed'),
    });

    return (
        <button
            type="button"
            onClick={() => login()}
            className="flex w-full items-center justify-center gap-3 rounded-2xl border border-white/[0.1] bg-white/[0.05] py-3 text-sm font-semibold transition-all hover:bg-white/[0.1] active:scale-[0.98]"
        >
            <svg className="h-5 w-5" viewBox="0 0 24 24">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 01-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#F5F5F7" />
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#F5F5F7" opacity="0.8" />
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#F5F5F7" opacity="0.6" />
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#F5F5F7" opacity="0.7" />
            </svg>
            {label}
        </button>
    );
}
