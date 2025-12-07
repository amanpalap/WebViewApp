/**
 * WebView Container App
 * A production-ready WebView container for loading external websites
 *
 * @format
 */

import React, { useState, useEffect, useRef } from 'react';
import {
  StatusBar,
  StyleSheet,
  useColorScheme,
  View,
  Alert,
  BackHandler,
  Linking,
} from 'react-native';

import {
  SafeAreaProvider,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import WebViewContainer, {
  WebViewContainerRef,
} from './src/components/WebViewContainer';
import SplashScreen from './src/components/SplashScreen';
import { appConfig, validateConfig } from './src/config/appConfig';
import {
  setupDeepLinkListener,
  handleOAuthDeepLink,
} from './src/utils/deepLink';
import { clearAuthData } from './src/utils/storage';

function App() {
  const isDarkMode = useColorScheme() === 'dark';
  const [showSplash, setShowSplash] = useState(true);

  useEffect(() => {
    Linking.getInitialURL().then((url) => {
      if (url) {
        console.log('⚡ App launched with initial URL:', url);
        if (url.startsWith('http')) {
          console.warn('🚫 Ignoring HTTPS launch, forcing normal app load');
          return;
        }
      }
    });
  }, []);

  // Validate configuration on app start
  useEffect(() => {
    const validation = validateConfig(appConfig);
    if (!validation.isValid) {
      console.error('App configuration error:', validation.error);
      Alert.alert(
        'Configuration Error',
        validation.error || 'Invalid app configuration',
        [{ text: 'OK' }]
      );
    }
  }, []);

  // Hide splash screen after duration
  useEffect(() => {
    const timer = setTimeout(() => {
      setShowSplash(false);
    }, 3000);

    return () => clearTimeout(timer);
  }, []);

  return (
    <SafeAreaProvider>
      <StatusBar
        barStyle={isDarkMode ? 'light-content' : 'dark-content'}
        backgroundColor="transparent"
        translucent
      />
      {showSplash ? <SplashScreen duration={3000} /> : <AppContent />}
    </SafeAreaProvider>
  );
}

function AppContent() {
  const safeAreaInsets = useSafeAreaInsets();
  const webViewRef = useRef<WebViewContainerRef>(null);

  /**
   * ✅ SINGLE, CORRECT deep-link handler
   * Finalizes OAuth, stores token, closes browser, reloads WebView
   */
  useEffect(() => {
    const cleanupDeepLink = setupDeepLinkListener((url: string) => {
      console.log('🔗 Deep link received in App:', url);

      handleOAuthDeepLink(
        url,
        (params) => {
          console.log('✅ OAuth finalized from deep link:', params);

          // Reload WebView to apply stored token and navigate to callback URL
          if (webViewRef.current && params.callbackUrl) {
            console.log('🔄 Reloading WebView to:', params.callbackUrl);
            // Give browser time to close
            setTimeout(() => {
              webViewRef.current?.reload();
            }, 500);
          }
        },
        (error) => {
          console.error('❌ OAuth deep link error:', error);
          Alert.alert('Authentication Error', error);
        }
      );
    });

    return cleanupDeepLink;
  }, []);

  // Handle Android back button
  useEffect(() => {
    const backHandler = BackHandler.addEventListener(
      'hardwareBackPress',
      () => {
        if (webViewRef.current) {
          webViewRef.current.goBack();
          return true;
        }
        return false;
      }
    );

    return () => backHandler.remove();
  }, []);

  const handleNavigationStateChange = (navState: any) => {
    console.log('Navigation changed:', navState.url);
  };

  const handleError = (error: any) => {
    console.error('WebView error:', error);
    Alert.alert(
      'Loading Error',
      'There was a problem loading the website. Please try again.',
      [{ text: 'OK' }]
    );
  };

  const handleOAuthSuccess = async () => {
    console.log('✅ OAuth flow completed successfully (WebView)');
  };

  const handleOAuthError = (error: string) => {
    console.error('❌ OAuth error:', error);
    Alert.alert('Authentication Failed', error);
  };

  const handleLogout = async () => {
    console.log('👋 User logged out, clearing auth data');
    await clearAuthData();
  };

  return (
    <View style={styles.container}>
      <WebViewContainer
        ref={webViewRef}
        initialURL={'https://indesol.com/'}
        onNavigationStateChange={handleNavigationStateChange}
        onError={handleError}
        onOAuthSuccess={handleOAuthSuccess}
        onOAuthError={handleOAuthError}
        config={{
          pullToRefreshEnabled: appConfig.enablePullToRefresh,
          javaScriptEnabled: appConfig.enableJavaScript,
          domStorageEnabled: appConfig.enableLocalStorage,
          cacheEnabled: appConfig.enableCache,
          userAgent: appConfig.customUserAgent,
        }}
        allowedDomains={appConfig.allowedDomains}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
});

export default App;
