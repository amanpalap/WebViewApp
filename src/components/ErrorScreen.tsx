import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    ScrollView,
} from 'react-native';

interface ErrorScreenProps {
    error: string;
    url?: string;
    onRetry?: () => void;
    onGoBack?: () => void;
    canGoBack?: boolean;
}

const ErrorScreen: React.FC<ErrorScreenProps> = ({
    error,
    url,
    onRetry,
    onGoBack,
    canGoBack = false,
}) => {
    const getErrorTitle = (errorMessage: string): string => {
        if (errorMessage.toLowerCase().includes('network')) {
            return 'Network Error';
        }
        if (errorMessage.toLowerCase().includes('timeout')) {
            return 'Connection Timeout';
        }
        if (errorMessage.toLowerCase().includes('ssl') || errorMessage.toLowerCase().includes('certificate')) {
            return 'Security Error';
        }
        if (errorMessage.toLowerCase().includes('not found') || errorMessage.includes('404')) {
            return 'Page Not Found';
        }
        return 'Loading Error';
    };

    const getErrorDescription = (errorMessage: string): string => {
        if (errorMessage.toLowerCase().includes('network')) {
            return 'Please check your internet connection and try again.';
        }
        if (errorMessage.toLowerCase().includes('timeout')) {
            return 'The website took too long to respond. Please try again.';
        }
        if (errorMessage.toLowerCase().includes('ssl') || errorMessage.toLowerCase().includes('certificate')) {
            return 'There was a problem with the website\'s security certificate.';
        }
        if (errorMessage.toLowerCase().includes('not found') || errorMessage.includes('404')) {
            return 'The page you\'re looking for could not be found.';
        }
        return 'Something went wrong while loading the page.';
    };

    const errorTitle = getErrorTitle(error);
    const errorDescription = getErrorDescription(error);

    return (
        <ScrollView style={styles.container} contentContainerStyle={styles.content}>
            <View style={styles.errorContainer}>
                {/* Error Icon */}
                <View style={styles.errorIcon}>
                    <Text style={styles.errorIconText}>⚠️</Text>
                </View>

                {/* Error Title */}
                <Text style={styles.errorTitle}>{errorTitle}</Text>

                {/* Error Description */}
                <Text style={styles.errorDescription}>{errorDescription}</Text>

                {/* URL Display */}
                {url && (
                    <View style={styles.urlContainer}>
                        <Text style={styles.urlLabel}>URL:</Text>
                        <Text style={styles.urlText} numberOfLines={2}>
                            {url}
                        </Text>
                    </View>
                )}

                {/* Technical Details (collapsible) */}
                <View style={styles.technicalDetails}>
                    <Text style={styles.technicalLabel}>Technical Details:</Text>
                    <Text style={styles.technicalText}>{error}</Text>
                </View>

                {/* Action Buttons */}
                <View style={styles.buttonContainer}>
                    {onRetry && (
                        <TouchableOpacity style={styles.retryButton} onPress={onRetry}>
                            <Text style={styles.retryButtonText}>Try Again</Text>
                        </TouchableOpacity>
                    )}

                    {canGoBack && onGoBack && (
                        <TouchableOpacity style={styles.backButton} onPress={onGoBack}>
                            <Text style={styles.backButtonText}>Go Back</Text>
                        </TouchableOpacity>
                    )}
                </View>
            </View>
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f5f5f5',
    },
    content: {
        flexGrow: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    errorContainer: {
        alignItems: 'center',
        maxWidth: 400,
        width: '100%',
    },
    errorIcon: {
        marginBottom: 20,
    },
    errorIconText: {
        fontSize: 64,
    },
    errorTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#333',
        textAlign: 'center',
        marginBottom: 12,
    },
    errorDescription: {
        fontSize: 16,
        color: '#666',
        textAlign: 'center',
        lineHeight: 24,
        marginBottom: 20,
    },
    urlContainer: {
        backgroundColor: '#f0f0f0',
        padding: 16,
        borderRadius: 8,
        marginBottom: 20,
        width: '100%',
    },
    urlLabel: {
        fontSize: 14,
        fontWeight: '600',
        color: '#333',
        marginBottom: 4,
    },
    urlText: {
        fontSize: 14,
        color: '#666',
        fontFamily: 'monospace',
    },
    technicalDetails: {
        backgroundColor: '#fff',
        padding: 16,
        borderRadius: 8,
        marginBottom: 30,
        width: '100%',
        borderWidth: 1,
        borderColor: '#e0e0e0',
    },
    technicalLabel: {
        fontSize: 14,
        fontWeight: '600',
        color: '#333',
        marginBottom: 8,
    },
    technicalText: {
        fontSize: 12,
        color: '#666',
        fontFamily: 'monospace',
        lineHeight: 18,
    },
    buttonContainer: {
        flexDirection: 'row',
        gap: 16,
        width: '100%',
        justifyContent: 'center',
    },
    retryButton: {
        backgroundColor: '#007AFF',
        paddingHorizontal: 24,
        paddingVertical: 12,
        borderRadius: 8,
        minWidth: 120,
    },
    retryButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
        textAlign: 'center',
    },
    backButton: {
        backgroundColor: '#f0f0f0',
        paddingHorizontal: 24,
        paddingVertical: 12,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#ccc',
        minWidth: 120,
    },
    backButtonText: {
        color: '#333',
        fontSize: 16,
        fontWeight: '500',
        textAlign: 'center',
    },
});

export default ErrorScreen;