#!/usr/bin/env node

/**
 * Development utility script for WebView Container App
 * Run with: node scripts/setup.js [url]
 */

const fs = require('fs');
const path = require('path');

const CONFIG_PATH = path.join(__dirname, '..', 'src', 'config', 'appConfig.ts');

function updateURL(newURL) {
  if (!newURL) {
    console.log('Usage: node scripts/setup.js <url>');
    console.log('Example: node scripts/setup.js https://www.example.com');
    process.exit(1);
  }

  // Basic URL validation
  if (!newURL.startsWith('http://') && !newURL.startsWith('https://')) {
    console.error('Error: URL must start with http:// or https://');
    process.exit(1);
  }

  try {
    // Read current config
    const configContent = fs.readFileSync(CONFIG_PATH, 'utf8');

    // Replace the defaultURL
    const updatedConfig = configContent.replace(
      /defaultURL: ['"].*?['"],/,
      `defaultURL: '${newURL}',`,
    );

    // Write back to file
    fs.writeFileSync(CONFIG_PATH, updatedConfig);

    console.log(`✅ Successfully updated defaultURL to: ${newURL}`);
    console.log('');
    console.log('Next steps:');
    console.log('1. Run: npm run ios (for iOS)');
    console.log('2. Run: npm run android (for Android)');
    console.log('');
    console.log('To customize further, edit: src/config/appConfig.ts');
  } catch (error) {
    console.error('Error updating configuration:', error.message);
    process.exit(1);
  }
}

// Get URL from command line arguments
const newURL = process.argv[2];
updateURL(newURL);
