/**
 * WebView configuration settings
 */

export interface WebViewConfig {
    // URL settings
    defaultURL?: string;
    allowedDomains?: string[];
    enforceHTTPS?: boolean;

    // Security settings
    javaScriptEnabled?: boolean;
    domStorageEnabled?: boolean;
    allowsInlineMediaPlayback?: boolean;
    mediaPlaybackRequiresUserAction?: boolean;
    allowsBackForwardNavigationGestures?: boolean;

    // UI settings
    showsHorizontalScrollIndicator?: boolean;
    showsVerticalScrollIndicator?: boolean;
    bounces?: boolean;
    pullToRefreshEnabled?: boolean;

    // Performance settings
    cacheEnabled?: boolean;
    incognito?: boolean;

    // User agent override
    userAgent?: string;

    // Navigation settings
    allowsLinkPreview?: boolean;
    dataDetectorTypes?: string[];
}

export const defaultWebViewConfig: WebViewConfig = {
    // Security-first defaults
    javaScriptEnabled: true,
    domStorageEnabled: true,
    allowsInlineMediaPlayback: true,
    mediaPlaybackRequiresUserAction: false,
    allowsBackForwardNavigationGestures: true,
    enforceHTTPS: false, // Set to true for production if needed

    // UI defaults for good user experience
    showsHorizontalScrollIndicator: false,
    showsVerticalScrollIndicator: false,
    bounces: true,
    pullToRefreshEnabled: true,

    // Performance defaults
    cacheEnabled: true,
    incognito: false,

    // iOS specific
    allowsLinkPreview: true,
    dataDetectorTypes: ['phoneNumber', 'link', 'address', 'calendarEvent'],
};

/**
 * Get WebView configuration with overrides
 */
export const getWebViewConfig = (overrides: Partial<WebViewConfig> = {}): WebViewConfig => {
    return {
        ...defaultWebViewConfig,
        ...overrides,
    };
};