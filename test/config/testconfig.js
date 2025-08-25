import config from '../../src/config/config.js';

if (process.env['NODE_ENV'] === 'DEVELOPMENT') {
  process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';
}
function setLocalLogging(localLogging) {
  config.LOCAL_LOGGING = localLogging;
}

function setAppInsightsLogging(appInisghtsLogging) {
  config.APPINSIGHTS_LOGGING = appInisghtsLogging;
}

function setDebugLogging(debugLogging) {
  config.DEBUG_LOGGING = debugLogging;
}

function setTestConfiguration(localLogging, appInisghtsLogging, debugLogging) {
  setLocalLogging(localLogging);
  setAppInsightsLogging(appInisghtsLogging);
  setDebugLogging(debugLogging);
}

const testConfig = {
  setLocalLogging,
  setAppInsightsLogging,
  setDebugLogging,
  setTestConfiguration,
  setTestConfigurationAllFalse: () => setTestConfiguration(false, false, false),
  setTestConfigurationAllTrue: () => setTestConfiguration(true, true, true),
};

export default testConfig;
