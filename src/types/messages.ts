/**
 * Message types for communication between React Native and WebView
 */

export type MessageType =
    | 'OPEN_OAUTH'
    | 'OAUTH_SUCCESS'
    | 'OAUTH_ERROR'
    | 'LOGIN_SUCCESS'
    | 'LOGOUT'
    | 'AUTO_LOGIN';

export interface WebViewMessage {
    type: MessageType;
    data?: Record<string, any>;
}

export interface OAuthData {
    provider: 'google' | 'facebook' | string;
    url: string;
    callbackUrl?: string;
}

export interface OAuthSuccessData {
    token: string;
    callbackUrl?: string;
    user?: Record<string, any>;
}

export interface OAuthErrorData {
    error: string;
    errorDescription?: string;
}

export interface LoginSuccessData {
    token: string;
    user?: Record<string, any>;
}
