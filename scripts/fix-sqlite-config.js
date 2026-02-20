#!/usr/bin/env node
/**
 * Removes the invalid "dependency.platforms.ios.project" from
 * react-native-sqlite-storage's react-native.config.js so the React Native CLI
 * does not warn. iOS linking is handled via the podspec; this field is deprecated.
 */
const fs = require('fs');
const path = require('path');

const configPath = path.join(
  __dirname,
  '..',
  'node_modules',
  'react-native-sqlite-storage',
  'react-native.config.js'
);

if (!fs.existsSync(configPath)) {
  process.exit(0);
}

let content = fs.readFileSync(configPath, 'utf8');
// Match the ios block including the trailing comma and newline, but not the next line's indentation
const invalidBlock = /\t\t\tios: \{\n\t\t\t\tproject: '\.\/platforms\/ios\/SQLite\.xcodeproj'\n\t\t\t\},\n/;
if (invalidBlock.test(content)) {
  content = content.replace(invalidBlock, '');
  fs.writeFileSync(configPath, content);
}
