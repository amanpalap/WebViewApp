# WebView Container App

A production-ready React Native WebView container app for loading external websites with comprehensive security, error handling, and user experience features.

## Features

✅ **Production Ready**

- Comprehensive error handling with user-friendly error screens
- Loading states with progress indicators
- URL validation and sanitization
- Security configurations for iOS and Android

✅ **Security**

- URL validation and domain restrictions
- Configurable HTTPS enforcement
- Safe browsing protections
- App Transport Security (ATS) configuration

✅ **User Experience**

- Pull-to-refresh functionality
- Loading progress indicators
- Responsive design with safe area handling
- Cross-platform compatibility (iOS & Android)

✅ **Developer Experience**

- TypeScript support
- Modular architecture
- Easy configuration
- Comprehensive documentation

## Quick Start

1. **Install Dependencies**

   ```bash
   npm install
   ```

2. **Configure Your Website**
   Edit `src/config/appConfig.ts`:

   ```typescript
   export const appConfig: AppConfig = {
     defaultURL: 'https://your-website.com', // Change this!
     appName: 'Your App Name',
     // ... other settings
   };
   ```

3. **Run the App**

   ```bash
   # iOS
   npm run ios

   # Android
   npm run android
   ```

## Configuration

### Basic Configuration

The main configuration is in `src/config/appConfig.ts`. Here are the key settings you can modify:

```typescript
export const appConfig: AppConfig = {
  // Your target website URL
  defaultURL: 'https://your-website.com',

  // App branding
  appName: 'Your App Name',

  // Security: Restrict navigation to specific domains (optional)
  allowedDomains: ['your-website.com', 'subdomain.your-website.com'],

  // Features
  enablePullToRefresh: true,
  enableJavaScript: true,
  enableLocalStorage: true,
  enableCache: true,

  // Custom user agent (optional)
  customUserAgent: 'YourApp/1.0.0',
};
```

### Advanced Configuration

For more advanced WebView settings, modify the WebView configuration in `src/config/webViewConfig.ts`:

```typescript
export const defaultWebViewConfig: WebViewConfig = {
  javaScriptEnabled: true,
  domStorageEnabled: true,
  allowsInlineMediaPlayback: true,
  // ... other WebView settings
};
```

## Security Configuration

### iOS Security (Info.plist)

The app is configured to allow external web content loading. For production apps, consider:

1. **Domain-specific ATS exceptions** instead of allowing all domains
2. **Certificate pinning** for additional security
3. **Content Security Policy** restrictions

### Android Security

- Internet permissions are automatically included
- Network security configuration can be added in `android/app/src/main/res/xml/`

## Project Structure

```
src/
├── components/
│   ├── WebViewContainer.tsx    # Main WebView component
│   ├── LoadingScreen.tsx       # Loading state UI
│   └── ErrorScreen.tsx         # Error handling UI
├── config/
│   ├── appConfig.ts           # Main app configuration
│   └── webViewConfig.ts       # WebView-specific settings
└── utils/
    └── urlValidator.ts        # URL validation utilities
```

## Customization

### Changing the Target URL

1. Open `src/config/appConfig.ts`
2. Update the `defaultURL` field
3. Optionally configure `allowedDomains` for restricted navigation

### Styling and Branding

- **Loading Screen**: Edit `src/components/LoadingScreen.tsx`
- **Error Screen**: Edit `src/components/ErrorScreen.tsx`
- **App Icons**: Replace files in `ios/WebViewApp/Images.xcassets/` and `android/app/src/main/res/mipmap-*/`

### Adding Custom Features

The modular architecture makes it easy to add features:

1. **Navigation Controls**: Add back/forward buttons to the WebView container
2. **Custom Headers**: Modify WebView configuration to include custom headers
3. **Deep Linking**: Add URL scheme handling in the app configuration
4. **Analytics**: Add tracking in the navigation state change handlers

## Building for Production

### iOS

1. **Update Bundle Identifier**: Change in Xcode project settings
2. **Configure App Store Icons**: Update `ios/WebViewApp/Images.xcassets/`
3. **Review ATS Settings**: Consider restricting to specific domains
4. **Test on Device**: Always test on physical devices

### Android

1. **Update Package Name**: Change in `android/app/build.gradle`
2. **Configure App Icons**: Update files in `android/app/src/main/res/mipmap-*/`
3. **Generate Signed APK**: Follow React Native documentation
4. **Test on Various Devices**: Test different screen sizes and Android versions

## Troubleshooting

### Common Issues

1. **WebView not loading**

   - Check network connectivity
   - Verify URL in configuration
   - Check iOS ATS settings for HTTPS requirements

2. **JavaScript not working**

   - Ensure `javaScriptEnabled: true` in configuration
   - Check for Content Security Policy restrictions on target site

3. **Domain restrictions not working**
   - Verify `allowedDomains` configuration
   - Check URL validation logic in `urlValidator.ts`

### Debug Mode

Enable detailed logging by adding console logs in:

- `src/components/WebViewContainer.tsx` (navigation events)
- `App.tsx` (error handling)

## Testing

Run the test suite:

```bash
npm test
```

The app includes basic render tests. For more comprehensive testing:

1. Add WebView interaction tests
2. Test URL validation logic
3. Test error handling scenarios

## Contributing

1. Fork the repository
2. Create a feature branch
3. Add tests for new features
4. Submit a pull request

## License

This project is open source. See LICENSE file for details.

## Support

For issues and questions:

1. Check the troubleshooting section above
2. Review React Native WebView documentation
3. Open an issue on the repository

---

**Note**: This is a production-ready template. Make sure to customize the configuration, branding, and security settings for your specific use case before deploying to app stores.

# OR using Yarn

yarn android

````

### iOS

For iOS, remember to install CocoaPods dependencies (this only needs to be run on first clone or after updating native deps).

The first time you create a new project, run the Ruby bundler to install CocoaPods itself:

```sh
bundle install
````

Then, and every time you update your native dependencies, run:

```sh
bundle exec pod install
```

For more information, please visit [CocoaPods Getting Started guide](https://guides.cocoapods.org/using/getting-started.html).

```sh
# Using npm
npm run ios

# OR using Yarn
yarn ios
```

If everything is set up correctly, you should see your new app running in the Android Emulator, iOS Simulator, or your connected device.

This is one way to run your app — you can also build it directly from Android Studio or Xcode.

## Step 3: Modify your app

Now that you have successfully run the app, let's make changes!

Open `App.tsx` in your text editor of choice and make some changes. When you save, your app will automatically update and reflect these changes — this is powered by [Fast Refresh](https://reactnative.dev/docs/fast-refresh).

When you want to forcefully reload, for example to reset the state of your app, you can perform a full reload:

- **Android**: Press the <kbd>R</kbd> key twice or select **"Reload"** from the **Dev Menu**, accessed via <kbd>Ctrl</kbd> + <kbd>M</kbd> (Windows/Linux) or <kbd>Cmd ⌘</kbd> + <kbd>M</kbd> (macOS).
- **iOS**: Press <kbd>R</kbd> in iOS Simulator.

## Congratulations! :tada:

You've successfully run and modified your React Native App. :partying_face:

### Now what?

- If you want to add this new React Native code to an existing application, check out the [Integration guide](https://reactnative.dev/docs/integration-with-existing-apps).
- If you're curious to learn more about React Native, check out the [docs](https://reactnative.dev/docs/getting-started).

# Troubleshooting

If you're having issues getting the above steps to work, see the [Troubleshooting](https://reactnative.dev/docs/troubleshooting) page.

# Learn More

To learn more about React Native, take a look at the following resources:

- [React Native Website](https://reactnative.dev) - learn more about React Native.
- [Getting Started](https://reactnative.dev/docs/environment-setup) - an **overview** of React Native and how setup your environment.
- [Learn the Basics](https://reactnative.dev/docs/getting-started) - a **guided tour** of the React Native **basics**.
- [Blog](https://reactnative.dev/blog) - read the latest official React Native **Blog** posts.
- [`@facebook/react-native`](https://github.com/facebook/react-native) - the Open Source; GitHub **repository** for React Native.
