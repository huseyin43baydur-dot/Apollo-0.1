// app.config.js — extends app.json with runtime environment variables.
// EAS Build injects APOLLO_API_URL from eas.json "env" at build time.
// During local development, set APOLLO_API_URL in your shell or a .env file.

const baseConfig = require('./app.json');

module.exports = {
  ...baseConfig.expo,
  scheme: 'apollo',
  extra: {
    ...baseConfig.expo.extra,
    apiUrl: process.env.APOLLO_API_URL || 'http://localhost:3000/api',
    eas: {
      projectId: process.env.EAS_PROJECT_ID || baseConfig.expo.extra?.eas?.projectId || 'apollo-01',
    },
  },
};
