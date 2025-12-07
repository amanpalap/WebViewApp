import React, {
    useState,
    useRef,
    useCallback,
    forwardRef,
    useImperativeHandle,
    useEffect,
} from 'react';
import { View, StyleSheet, Alert, Linking } from 'react-native';
import WebView, { WebViewNavigation } from 'react-native-webview';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import InAppBrowser from 'react-native-inappbrowser-reborn';

import ErrorScreen from './ErrorScreen';
import { validateAndSanitizeURL, isURLAllowed, getDomainFromURL } from '../utils/urlValidator';
import { getWebViewConfig, WebViewConfig } from '../config/webViewConfig';
import { WebViewMessage, OAuthData, LoginSuccessData } from '../types/messages';
import { getDeepLinkURL } from '../utils/deepLink';
import { storeToken, getToken, storeUserData, clearAuthData } from '../utils/storage';

interface WebViewContainerProps {
    initialURL: string;
    config?: Partial<WebViewConfig>;
    allowedDomains?: string[];
    onNavigationStateChange?: (navState: WebViewNavigation) => void;
    onError?: (error: any) => void;
    onLoadEnd?: () => void;
    onLoadStart?: () => void;
    onOAuthSuccess?: (token: string, callbackUrl?: string) => void;
    onOAuthError?: (error: string) => void;
}

interface NavigationState {
    canGoBack: boolean;
    canGoForward: boolean;
    currentUrl: string;
    loading: boolean;
    title: string;
}

export interface WebViewContainerRef {
    goBack: () => void;
    goForward: () => void;
    reload: () => void;
    canGoBack: boolean;
}

/**
 * Local helper: append our deep-link redirect_uri to the OAuth URL
 */
const buildOAuthRedirectURL = (oauthUrl: string): string => {
    try {
        let url = oauthUrl;
        const separator = url.includes('?') ? '&' : '?';
        const redirectUri = getDeepLinkURL();

        url += `${separator}redirect_uri=${encodeURIComponent(redirectUri)}`;
        return url;
    } catch (err) {
        console.error('Error building OAuth redirect URL:', err);
        return oauthUrl;
    }
};

const WebViewContainer = forwardRef<WebViewContainerRef, WebViewContainerProps>(
    (
        {
            initialURL,
            config: configOverrides = {},
            allowedDomains,
            onNavigationStateChange,
            onError,
            onLoadEnd,
            onLoadStart,
            onOAuthSuccess,
            onOAuthError,
        },
        ref
    ) => {
        const insets = useSafeAreaInsets();
        const webViewRef = useRef<WebView>(null);

        // Configuration
        const config = getWebViewConfig(configOverrides);

        // State management
        const [currentUrl, setCurrentUrl] = useState<string>('');
        const [isLoading, setIsLoading] = useState<boolean>(true);
        const [loadingProgress, setLoadingProgress] = useState<number>(0);
        const [error, setError] = useState<string | null>(null);
        const [storedToken, setStoredToken] = useState<string | null>(null);
        const [navState, setNavState] = useState<NavigationState>({
            canGoBack: false,
            canGoForward: false,
            currentUrl: '',
            loading: true,
            title: '',
        });

        // Load stored token on mount
        useEffect(() => {
            const loadToken = async () => {
                const token = await getToken();
                if (token) {
                    setStoredToken(token);
                    console.log('✅ Stored token loaded for auto-login');
                }
            };
            loadToken();
        }, []);

        // Expose methods to parent component
        useImperativeHandle(
            ref,
            () => ({
                goBack: () => {
                    if (navState.canGoBack) {
                        webViewRef.current?.goBack();
                    }
                },
                goForward: () => {
                    if (navState.canGoForward) {
                        webViewRef.current?.goForward();
                    }
                },
                reload: () => {
                    webViewRef.current?.reload();
                },
                canGoBack: navState.canGoBack,
            }),
            [navState.canGoBack, navState.canGoForward]
        );

        // Initialize with validated URL
        const [initialValidatedURL] = useState(() => {
            const validation = validateAndSanitizeURL(initialURL);
            if (!validation.isValid) {
                throw new Error(validation.error || 'Invalid initial URL');
            }
            return validation.sanitizedUrl!;
        });

        // Navigation handlers
        const handleNavigationStateChange = useCallback(
            (navState: WebViewNavigation) => {
                setNavState({
                    canGoBack: navState.canGoBack,
                    canGoForward: navState.canGoForward,
                    currentUrl: navState.url,
                    loading: navState.loading,
                    title: navState.title || '',
                });

                setCurrentUrl(navState.url);
                setIsLoading(navState.loading);

                onNavigationStateChange?.(navState);
            },
            [onNavigationStateChange]
        );

        // OAuth browser handler - defined early so it can be used by navigation handler
        const openOAuthBrowser = useCallback(
            async (data: OAuthData) => {
                try {
                    console.log('🌐 Opening OAuth browser for:', data.provider);
                    console.log('🔗 OAuth URL:', data.url);

                    const oauthUrl = data.url;

                    if (await InAppBrowser.isAvailable()) {
                        // Use open() instead of openAuth() since OAuth redirects to website, not deep link
                        await InAppBrowser.open(oauthUrl, {
                            // iOS Properties
                            dismissButtonStyle: 'cancel',
                            preferredBarTintColor: '#ffffff',
                            preferredControlTintColor: '#000000',
                            readerMode: false,
                            animated: true,
                            modalPresentationStyle: 'fullScreen',
                            modalTransitionStyle: 'coverVertical',
                            modalEnabled: true,
                            enableBarCollapsing: false,
                            // Android Properties
                            showTitle: false,
                            toolbarColor: '#ffffff',
                            secondaryToolbarColor: 'black',
                            navigationBarColor: 'black',
                            navigationBarDividerColor: 'white',
                            enableUrlBarHiding: true,
                            enableDefaultShare: false,
                            forceCloseOnRedirection: false,
                            hasBackButton: false,
                            browserPackage: undefined,
                            // Specify our animations
                            animations: {
                                startEnter: 'slide_in_right',
                                startExit: 'slide_out_left',
                                endEnter: 'slide_in_left',
                                endExit: 'slide_out_right',
                            },
                        });

                        console.log('📱 OAuth browser opened successfully');
                        // The deep link will be handled by App.tsx listener
                        // When user completes OAuth, your website will redirect to:
                        // indesolapp://oauth-callback?success=true&token=...&callbackUrl=...
                    } else {
                        console.warn('⚠️ InAppBrowser not available, falling back to Linking');
                        await Linking.openURL(oauthUrl);
                    }
                } catch (error) {
                    console.error('❌ Error opening OAuth browser:', error);
                    const errorMsg =
                        error instanceof Error
                            ? error.message
                            : 'Failed to open authentication';
                    onOAuthError?.(errorMsg);
                    Alert.alert('Error', errorMsg);
                }
            },
            [onOAuthError]
        );

        const handleShouldStartLoadWithRequest = useCallback(
            (request: any): boolean => {
                const { url, navigationType } = request;

                console.log('🔍 Navigation request:', { url, navigationType });

                // Check if it's a direct OAuth provider URL (always intercept these)
                const isOAuthProvider =
                    url.includes('accounts.google.com/v3/signin') ||
                    url.includes('accounts.google.com/o/oauth2') ||
                    url.includes('accounts.google.com/signin/oauth') ||
                    url.includes('www.facebook.com/login') ||
                    url.includes('www.facebook.com/v') ||
                    url.includes('facebook.com/login');

                if (isOAuthProvider) {
                    console.log('🔐 Direct OAuth provider URL detected, opening in external browser');
                    console.log('🔗 URL:', url);

                    let provider = 'oauth';
                    if (url.includes('google')) provider = 'google';
                    else if (url.includes('facebook')) provider = 'facebook';

                    openOAuthBrowser({
                        provider,
                        url: url,
                        callbackUrl: '/app-selection',
                    });
                    return false;
                }

                // Only intercept user-initiated navigation (clicks), not initial page loads
                const isUserClick = navigationType === 'click' || navigationType === 'formsubmit';

                // Check if it's an OAuth/auth URL that should open in external browser
                // Only intercept these on user clicks, not initial loads
                if (isUserClick && (
                    url.includes('/auth/signin') ||
                    url.includes('/api/auth/signin') ||
                    url.includes('/api/auth/callback')
                )) {
                    // Skip if it's our callback handler
                    if (url.includes('/auth/callback?from=app')) {
                        console.log('✅ Allowing app callback URL in WebView');
                        return true;
                    }

                    console.log('🔐 User clicked OAuth URL, opening in external browser:', url);

                    // Extract provider from URL
                    let provider = 'oauth';
                    if (url.includes('google')) provider = 'google';
                    else if (url.includes('facebook')) provider = 'facebook';

                    // Build callback route in Next.js that knows it's from the app
                    const appCallbackUrl = `/auth/callback?from=app&appCallbackUrl=${encodeURIComponent(
                        '/app-selection'
                    )}`;

                    // Extract origin (protocol + host)
                    const origin = url.split('/').slice(0, 3).join('/');

                    const nextAuthSignInUrl = `${origin}/api/auth/signin/${provider}?callbackUrl=${encodeURIComponent(
                        appCallbackUrl
                    )}`;

                    console.log('✅ OAuth origin:', origin);
                    console.log('➡️ NextAuth URL:', nextAuthSignInUrl);

                    openOAuthBrowser({
                        provider,
                        url: nextAuthSignInUrl,
                        callbackUrl: appCallbackUrl,
                    });

                    return false; // Prevent WebView from loading this URL
                }                // Validate URL
                const validation = validateAndSanitizeURL(url);
                if (!validation.isValid) {
                    Alert.alert(
                        'Invalid URL',
                        validation.error || 'The URL is not valid'
                    );
                    return false;
                }

                // Check domain allowlist if configured
                if (allowedDomains && !isURLAllowed(url, allowedDomains)) {
                    Alert.alert(
                        'Blocked Website',
                        `Navigation to ${getDomainFromURL(url)} is not allowed.`
                    );
                    return false;
                }

                return true;
            },
            [allowedDomains, openOAuthBrowser]
        );

        const handleError = useCallback(
            (syntheticEvent: any) => {
                const { nativeEvent } = syntheticEvent;
                const errorMessage =
                    nativeEvent.description ||
                    nativeEvent.error ||
                    'Unknown error';

                setError(errorMessage);
                setIsLoading(false);

                onError?.(nativeEvent);
            },
            [onError]
        );

        const handleLoadStart = useCallback(() => {
            setError(null);
            setIsLoading(true);
            setLoadingProgress(0);
            onLoadStart?.();
        }, [onLoadStart]);

        const handleLoadEnd = useCallback(() => {
            setIsLoading(false);
            setLoadingProgress(1);
            onLoadEnd?.();
        }, [onLoadEnd]);

        const handleLoadProgress = useCallback((event: any) => {
            setLoadingProgress(event.nativeEvent.progress);
        }, []);

        const handleWebViewMessage = useCallback(
            async (event: any) => {
                try {
                    const message: WebViewMessage = JSON.parse(event.nativeEvent.data);
                    console.log('📨 Message from WebView:', message.type);

                    switch (message.type) {
                        case 'OPEN_OAUTH':
                            await openOAuthBrowser(message.data as OAuthData);
                            break;

                        case 'LOGIN_SUCCESS':
                            console.log('✅ Login successful from WebView');
                            const loginData = message.data as LoginSuccessData;
                            if (loginData?.token) {
                                await storeToken(loginData.token);
                                setStoredToken(loginData.token);
                                console.log('✅ Token stored from WebView login');
                            }
                            if (loginData?.user) {
                                await storeUserData(loginData.user);
                                console.log('✅ User data stored');
                            }
                            break;

                        case 'LOGOUT':
                            console.log('👋 User logged out from WebView');
                            await clearAuthData();
                            setStoredToken(null);
                            console.log('✅ Auth data cleared');
                            break;

                        default:
                            console.log('Unknown message type:', message.type);
                    }
                } catch (error) {
                    console.error('❌ Error handling WebView message:', error);
                }
            },
            [openOAuthBrowser]
        );

        // Action handlers
        const handleRetry = useCallback(() => {
            setError(null);
            webViewRef.current?.reload();
        }, []);

        const handleGoBack = useCallback(() => {
            if (navState.canGoBack) {
                webViewRef.current?.goBack();
            }
        }, [navState.canGoBack]);

        const handleRefresh = useCallback(() => {
            webViewRef.current?.reload();
        }, []);

        // Render error screen
        if (error) {
            return (
                <View style={[styles.container, { paddingTop: insets.top }]}>
                    <ErrorScreen
                        error={error}
                        url={currentUrl}
                        onRetry={handleRetry}
                        onGoBack={handleGoBack}
                        canGoBack={navState.canGoBack}
                    />
                </View>
            );
        }

        return (
            <SafeAreaView style={{ flex: 1 }} edges={['top', 'bottom']}>
                <WebView
                    ref={webViewRef}
                    source={{ uri: initialValidatedURL }}
                    style={styles.webview}
                    contentInset={{ bottom: insets.bottom }}
                    // Navigation settings
                    onNavigationStateChange={handleNavigationStateChange}
                    onShouldStartLoadWithRequest={handleShouldStartLoadWithRequest}
                    // Loading handlers
                    onLoadStart={handleLoadStart}
                    onLoadEnd={handleLoadEnd}
                    onLoadProgress={handleLoadProgress}
                    onError={handleError}
                    // Message handling for OAuth
                    onMessage={handleWebViewMessage}
                    // Configuration
                    javaScriptEnabled={config.javaScriptEnabled}
                    domStorageEnabled={config.domStorageEnabled}
                    allowsInlineMediaPlayback={config.allowsInlineMediaPlayback}
                    mediaPlaybackRequiresUserAction={
                        config.mediaPlaybackRequiresUserAction
                    }
                    allowsBackForwardNavigationGestures={
                        config.allowsBackForwardNavigationGestures
                    }
                    showsHorizontalScrollIndicator={
                        config.showsHorizontalScrollIndicator
                    }
                    showsVerticalScrollIndicator={config.showsVerticalScrollIndicator}
                    bounces={config.bounces}
                    cacheEnabled={config.cacheEnabled}
                    incognito={config.incognito}
                    userAgent={config.userAgent}
                    // Disable zoom and pinch gestures
                    scalesPageToFit={false}
                    injectedJavaScriptBeforeContentLoaded={`
                        // Detect and set up React Native WebView globals
                        window.isReactNativeWebView = true;
                        window.ReactNativeWebView = {
                          postMessage: function(message) {
                            window.postMessage(message);
                          }
                        };
                        true;
                    `}
                    injectedJavaScript={`
                        (function() {
                          // Set viewport meta tag to disable zoom
                          var meta = document.querySelector('meta[name=viewport]');
                          if (!meta) {
                            meta = document.createElement('meta');
                            meta.name = 'viewport';
                            document.head.appendChild(meta);
                          }
                          meta.content = 'width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, shrink-to-fit=no';
                          
                          // Disable pinch zoom gestures
                          document.addEventListener('gesturestart', function(e) {
                            e.preventDefault();
                          });
                          document.addEventListener('touchmove', function(e) {
                            if (e.scale !== 1) {
                              e.preventDefault();
                            }
                          }, { passive: false });

                          // Auto-inject stored token for auto-login
                          const token = '${storedToken || ''}';
                          if (token) {
                            console.log('🔐 Auto-login: Injecting stored token');
                            window.postMessage(JSON.stringify({
                              type: 'AUTO_LOGIN',
                              data: { token: token }
                            }));
                          }
                        })();
                        true;
                    `}
                    // Performance optimization
                    startInLoadingState={true}
                    // Cookie and session handling for OAuth
                    sharedCookiesEnabled={true}
                    // Security
                    mixedContentMode="compatibility"
                    thirdPartyCookiesEnabled={false}
                />
            </SafeAreaView>
        );
    }
);

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
    },
    webview: {
        flex: 1,
    },
});

export default WebViewContainer;
