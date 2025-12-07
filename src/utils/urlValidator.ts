/**
 * URL validation and sanitization utilities
 */

export interface URLValidationResult {
    isValid: boolean;
    sanitizedUrl?: string;
    error?: string;
}

/**
 * Simple URL parsing for React Native environment
 */
interface ParsedURL {
    protocol: string;
    hostname: string;
    pathname: string;
    search: string;
    hash: string;
    port: string;
    full: string;
}

const parseURL = (url: string): ParsedURL | null => {
    try {
        // Basic URL regex pattern
        const urlRegex = /^(https?):\/\/(([^\/:]+)(?::(\d+))?)(\/[^?#]*)?(\?[^#]*)?(#.*)?$/i;
        const match = url.match(urlRegex);

        if (!match) {
            return null;
        }

        return {
            protocol: match[1] + ':',
            hostname: match[3],
            port: match[4] || '',
            pathname: match[5] || '/',
            search: match[6] || '',
            hash: match[7] || '',
            full: url,
        };
    } catch {
        return null;
    }
};

/**
 * Validates and sanitizes a URL for WebView loading
 */
export const validateAndSanitizeURL = (url: string): URLValidationResult => {
    if (!url || typeof url !== 'string') {
        return {
            isValid: false,
            error: 'URL is required and must be a string',
        };
    }

    // Remove leading/trailing whitespace
    const trimmedUrl = url.trim();

    if (trimmedUrl.length === 0) {
        return {
            isValid: false,
            error: 'URL cannot be empty',
        };
    }

    // Add protocol if missing
    let processedUrl = trimmedUrl;
    if (!processedUrl.match(/^https?:\/\//i)) {
        processedUrl = `https://${processedUrl}`;
    }

    const urlObject = parseURL(processedUrl);

    if (!urlObject) {
        return {
            isValid: false,
            error: 'Invalid URL format',
        };
    }

    // Enforce HTTPS for security (can be relaxed for development)
    if (urlObject.protocol !== 'https:' && urlObject.protocol !== 'http:') {
        return {
            isValid: false,
            error: 'Only HTTP and HTTPS URLs are supported',
        };
    }

    // Basic domain validation
    if (!urlObject.hostname || urlObject.hostname.length === 0) {
        return {
            isValid: false,
            error: 'Invalid hostname',
        };
    }

    // Check for localhost or private IPs (allow in development)
    const isLocalhost = urlObject.hostname === 'localhost' ||
        urlObject.hostname === '127.0.0.1' ||
        urlObject.hostname === '10.0.2.2' || // Android emulator host access
        urlObject.hostname.endsWith('.local');

    return {
        isValid: true,
        sanitizedUrl: urlObject.full,
    };
};

/**
 * Checks if a URL should be allowed to load
 */
export const isURLAllowed = (url: string, allowedDomains?: string[]): boolean => {
    if (!allowedDomains || allowedDomains.length === 0) {
        return true; // Allow all domains if no restrictions
    }

    const urlObject = parseURL(url);
    if (!urlObject) {
        return false;
    }

    return allowedDomains.some(domain =>
        urlObject.hostname === domain ||
        urlObject.hostname.endsWith(`.${domain}`)
    );
};

/**
 * Extracts domain from URL for display purposes
 */
export const getDomainFromURL = (url: string): string => {
    const urlObject = parseURL(url);
    return urlObject ? urlObject.hostname : 'Unknown Domain';
};