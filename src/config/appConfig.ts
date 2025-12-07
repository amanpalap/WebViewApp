/**
 * App Configuration
 * Modify these settings to customize your WebView app
 */

export interface AppConfig {
    // Primary URL to load
    defaultURL: string;

    // App branding
    appName: string;

    // Domain restrictions (optional)
    allowedDomains?: string[];

    // Security settings
    enforceHTTPS: boolean;

    // Features
    enablePullToRefresh: boolean;
    enableJavaScript: boolean;
    enableLocalStorage: boolean;
    enableCache: boolean;

    // UI customization
    showLoadingProgress: boolean;
    customUserAgent?: string;
}

// =====================
// DEFAULT APP SETTINGS
// =====================

export const appConfig: AppConfig = {
    // ✔ Localhost works
    // ✔ HTTP allowed
    // ❗ Replace this later with your real URL
    defaultURL: "http://localhost:3000",

    appName: "WebView App",

    // OPTIONAL: Restrict navigation to specific domains
    // allowedDomains: ["yourdomain.com"],

    // Security settings
    enforceHTTPS: false, // Set true in production if needed

    // Feature settings
    enablePullToRefresh: true,
    enableJavaScript: true,
    enableLocalStorage: true,
    enableCache: true,

    // UI settings
    showLoadingProgress: true,

    // customUserAgent: "YourApp/1.0 (Mobile; iOS)"
};

// ============================
// CONFIG VALIDATOR (IMPROVED)
// ============================

export const validateConfig = (
    config: AppConfig
): { isValid: boolean; error?: string } => {
    if (!config.defaultURL || typeof config.defaultURL !== "string") {
        return {
            isValid: false,
            error: "Default URL must be a non-empty string",
        };
    }

    // ✔ Safe & correct URL validation (supports localhost, HTTPS, HTTP, IP)
    try {
        new URL(config.defaultURL);
    } catch {
        return {
            isValid: false,
            error: `Invalid defaultURL format: ${config.defaultURL}`,
        };
    }

    if (
        config.allowedDomains &&
        !Array.isArray(config.allowedDomains)
    ) {
        return {
            isValid: false,
            error: "allowedDomains must be an array of domain strings",
        };
    }

    return { isValid: true };
};
