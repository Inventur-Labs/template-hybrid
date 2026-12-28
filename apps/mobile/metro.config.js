// Expo's defaults, plus the ids Sentry uses to match an error to its source map.
const { getSentryExpoConfig } = require('@sentry/react-native/metro');

const config = getSentryExpoConfig(__dirname);

// The website uses a newer major version of Sentry, so the workspace holds
// several copies of the version this app needs. Resolving every Sentry package
// from one place puts a single copy in the app instead of six.
const sentryPackage = require.resolve('@sentry/react-native/package.json');
const resolveRequest = config.resolver.resolveRequest;

config.resolver.resolveRequest = (context, moduleName, platform) => {
  const resolve = resolveRequest ?? context.resolveRequest;
  if (moduleName.startsWith('@sentry/') && moduleName !== '@sentry/react-native') {
    return resolve({ ...context, originModulePath: sentryPackage }, moduleName, platform);
  }
  return resolve(context, moduleName, platform);
};

module.exports = config;
