import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    ActivityIndicator,
} from 'react-native';
import { getDomainFromURL } from '../utils/urlValidator';

interface LoadingScreenProps {
    progress?: number;
    url?: string;
    onCancel?: () => void;
}

const LoadingScreen: React.FC<LoadingScreenProps> = ({
    progress = 0,
    url,
    onCancel,
}) => {
    const displayUrl = url ? getDomainFromURL(url) : 'Loading...';
    const progressPercentage = Math.round(progress * 100);

    return (
        <View style={styles.container}>
            <View style={styles.content}>
                <ActivityIndicator size="large" color="#007AFF" />

                <Text style={styles.loadingText}>Loading Website</Text>

                {url && (
                    <Text style={styles.urlText} numberOfLines={1}>
                        {displayUrl}
                    </Text>
                )}

                {progress > 0 && progress < 1 && (
                    <View style={styles.progressContainer}>
                        <View style={styles.progressBar}>
                            <View
                                style={[
                                    styles.progressFill,
                                    { width: `${progressPercentage}%` },
                                ]}
                            />
                        </View>
                        <Text style={styles.progressText}>{progressPercentage}%</Text>
                    </View>
                )}

                {onCancel && (
                    <TouchableOpacity style={styles.cancelButton} onPress={onCancel}>
                        <Text style={styles.cancelButtonText}>Cancel</Text>
                    </TouchableOpacity>
                )}
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f5f5f5',
        justifyContent: 'center',
        alignItems: 'center',
    },
    content: {
        alignItems: 'center',
        padding: 20,
        maxWidth: 300,
    },
    loadingText: {
        fontSize: 18,
        fontWeight: '600',
        color: '#333',
        marginTop: 16,
        marginBottom: 8,
    },
    urlText: {
        fontSize: 14,
        color: '#666',
        textAlign: 'center',
        marginBottom: 20,
    },
    progressContainer: {
        width: '100%',
        alignItems: 'center',
        marginBottom: 20,
    },
    progressBar: {
        width: '100%',
        height: 4,
        backgroundColor: '#e0e0e0',
        borderRadius: 2,
        overflow: 'hidden',
    },
    progressFill: {
        height: '100%',
        backgroundColor: '#007AFF',
        borderRadius: 2,
    },
    progressText: {
        fontSize: 12,
        color: '#666',
        marginTop: 8,
    },
    cancelButton: {
        paddingHorizontal: 20,
        paddingVertical: 10,
        backgroundColor: '#f0f0f0',
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#ccc',
    },
    cancelButtonText: {
        fontSize: 16,
        color: '#666',
        fontWeight: '500',
    },
});

export default LoadingScreen;