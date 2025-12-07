import React, { useEffect, useRef, useMemo } from 'react';
import { View, StyleSheet, Animated, ImageBackground } from 'react-native';

interface SplashScreenProps {
    duration?: number;
}

const SplashScreen: React.FC<SplashScreenProps> = ({ duration = 3000 }) => {
    // Animation values
    const fadeAnim1 = useRef(new Animated.Value(0)).current;
    const fadeAnim2 = useRef(new Animated.Value(0)).current;
    const part1Position = useRef(new Animated.Value(0)).current;
    const part2ScaleX = useRef(new Animated.Value(0)).current;
    const whiteOverlay = useRef(new Animated.Value(0)).current;

    // Calculate timing percentages
    const timing = useMemo(
        () => ({
            initialDelay: duration * 0.12,
            fadeIn1: duration * 0.18,
            shortDelay: duration * 0.03,
            fadeIn2: duration * 0.1,
            animation: duration * 0.18,
            hold: duration * 0.27,
        }),
        [duration],
    );

    useEffect(() => {
        // Animation sequence
        setTimeout(() => {
            Animated.timing(fadeAnim1, {
                toValue: 1,
                duration: timing.fadeIn1,
                useNativeDriver: true,
            }).start(() => {
                setTimeout(() => {
                    Animated.timing(fadeAnim2, {
                        toValue: 1,
                        duration: timing.fadeIn2,
                        useNativeDriver: true,
                    }).start(() => {
                        Animated.parallel([
                            Animated.timing(part1Position, {
                                toValue: -102.5,
                                duration: timing.animation,
                                useNativeDriver: true,
                            }),
                            Animated.timing(part2ScaleX, {
                                toValue: 1,
                                duration: timing.animation,
                                useNativeDriver: true,
                            }),
                            Animated.timing(whiteOverlay, {
                                toValue: 0.75,
                                duration: timing.animation,
                                useNativeDriver: true,
                            }),
                        ]).start();
                    });
                }, timing.shortDelay);
            });
        }, timing.initialDelay);
    }, [
        duration,
        timing,
        fadeAnim1,
        fadeAnim2,
        part1Position,
        part2ScaleX,
        whiteOverlay,
    ]);

    return (
        <ImageBackground
            source={require('../assets/gradient/Splash_Background.png')}
            style={styles.container}>
            <Animated.View style={[styles.whiteOverlay, { opacity: whiteOverlay }]} />

            <View style={styles.logoContainer}>
                <Animated.Image
                    source={require('../assets/Logo/Logo_Part1.png')}
                    style={[
                        styles.logoPart1,
                        {
                            opacity: fadeAnim1,
                            transform: [{ translateX: part1Position }],
                        },
                    ]}
                    resizeMode="contain"
                />

                <Animated.Image
                    source={require('../assets/Logo/Logo_Part2.png')}
                    style={[
                        styles.logoPart2,
                        {
                            opacity: fadeAnim2,
                            transform: [{ translateX: 42.5 }, { scaleX: part2ScaleX }],
                        },
                    ]}
                    resizeMode="contain"
                />
            </View>
        </ImageBackground>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    whiteOverlay: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: '#FFFFFF',
    },
    logoContainer: {
        justifyContent: 'center',
        alignItems: 'center',
        flexDirection: 'row',
        zIndex: 1,
    },
    logoPart1: {
        width: 80,
        height: 109,
        position: 'absolute',
    },
    logoPart2: {
        width: 200,
        height: 130,
        position: 'absolute',
    },
});

export default SplashScreen;