/**
 * Deep link utility functions for OAuth flow
 * Compatible with NextAuth + external browser OAuth
 */

import { Linking, Alert } from 'react-native';
import InAppBrowser from 'react-native-inappbrowser-reborn';
import { storeToken } from './storage';

const DEEP_LINK_SCHEME = 'indesolapp';
const OAUTH_CALLBACK_HOST = 'oauth-callback';

let oauthHandled = false;

/**
 * Build the deep-link base URL (used by Next.js callback)
 * -> indesolapp://oauth-callback
 */
export const getDeepLinkURL = (): string => {
    return `${DEEP_LINK_SCHEME}://${OAUTH_CALLBACK_HOST}`;
};

/**
 * Check whether a URL is our OAuth deep-link callback
 */
export const isDeepLinkOAuthCallback = (url: string): boolean => {
    return (
        typeof url === 'string' &&
        url.startsWith(`${DEEP_LINK_SCHEME}://`) &&
        url.includes(OAUTH_CALLBACK_HOST)
    );
};

/**
 * Parse URL query parameters manually (RN-safe)
 */
const parseQueryParams = (url: string): Record<string, string> => {
    const queryIndex = url.indexOf('?');
    if (queryIndex === -1) return {};

    const queryString = url.substring(queryIndex + 1);
    const params: Record<string, string> = {};

    queryString.split('&').forEach((param) => {
        const [key, value] = param.split('=');
        if (key) {
            params[decodeURIComponent(key)] = decodeURIComponent(value || '');
        }
    });

    return params;
};

export interface OAuthCallbackParams {
    success: boolean;
    token?: string;
    error?: string;
    errorDescription?: string;
    callbackUrl?: string;
}

/**
 * Parse OAuth deep-link callback URL
 */
export const parseOAuthCallbackURL = (
    deepLinkUrl: string
): OAuthCallbackParams | null => {
    try {
        const params = parseQueryParams(deepLinkUrl);

        return {
            success: params.success === 'true',
            token: params.token || undefined,
            error: params.error || undefined,
            errorDescription: params.error_description || undefined,
            callbackUrl: params.callbackUrl || undefined,
        };
    } catch (err) {
        console.error('❌ Error parsing OAuth callback URL:', err);
        return null;
    }
};

/**
 * Finalize OAuth after deep-link is received
 * - Stores token
 * - Closes InAppBrowser
 * - Prevents duplicate execution
 */
export const handleOAuthDeepLink = async (
    deepLinkUrl: string,
    onSuccess?: (params: OAuthCallbackParams) => void,
    onError?: (error: string) => void
) => {
    if (oauthHandled) return;
    if (!isDeepLinkOAuthCallback(deepLinkUrl)) return;

    const params = parseOAuthCallbackURL(deepLinkUrl);
    if (!params) return;

    oauthHandled = true;

    try {
        if (params.success && params.token) {
            console.log('✅ OAuth deep-link success');

            // Store API token securely
            await storeToken(params.token);
            console.log('💾 Token stored from deep link');

            // Close browser if still open
            try {
                await InAppBrowser.close();
                console.log('🔒 InAppBrowser closed');
            } catch (err) {
                console.log('ℹ️ Browser already closed or not available');
            }

            onSuccess?.(params);
        } else {
            const errorMsg =
                params.errorDescription ||
                params.error ||
                'OAuth login failed';

            console.error('❌ OAuth deep-link error:', errorMsg);
            onError?.(errorMsg);
        }
    } catch (err) {
        console.error('❌ Failed to handle OAuth deep-link:', err);
        onError?.('Failed to complete authentication');
    }
};

/**
 * Open any deep link safely
 */
export const openDeepLink = async (deepLinkUrl: string): Promise<boolean> => {
    try {
        const canOpen = await Linking.canOpenURL(deepLinkUrl);
        if (!canOpen) {
            console.warn('Cannot open deep link URL:', deepLinkUrl);
            return false;
        }

        await Linking.openURL(deepLinkUrl);
        return true;
    } catch (err) {
        console.error('Error opening deep link:', err);
        Alert.alert('Error', 'Failed to open the requested link');
        return false;
    }
};

/**
 * Setup global deep-link listener
 */
export const setupDeepLinkListener = (
    onDeepLink: (url: string) => void
): (() => void) => {
    // Runtime deep-links
    const subscription = Linking.addEventListener('url', ({ url }) => {
        console.log('📱 Deep-link received:', url);
        onDeepLink(url);
    });

    // Cold start deep-link
    Linking.getInitialURL()
        .then((url) => {
            if (url) {
                console.log('📱 Initial deep-link:', url);
                onDeepLink(url);
            }
        })
        .catch((err) => {
            console.error('Error getting initial URL:', err);
        });

    return () => {
        subscription.remove();
        oauthHandled = false;
    };
};
