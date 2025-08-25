import appInsights from 'applicationinsights';
import getAppConfigValue from '../utils/appConfigUtils.js';

const appInsightsConnectionString = await getAppConfigValue('appInsightsConnectionString');
/**
 *  Configuration file for app Insights to capture all the logs.
 * @author Aman Jain <c_amanjain@costco.com>
 * @returns {appInsights} Represent transformed string value
 */
if (!appInsights.defaultClient) {
  appInsights
    .setup(appInsightsConnectionString)
    .setAutoCollectRequests(true)
    .setAutoCollectPerformance(true, true)
    .setAutoCollectExceptions(true)
    .setAutoCollectDependencies(true)
    .setAutoCollectConsole(true, false)
    .setAutoCollectPreAggregatedMetrics(true)
    .setSendLiveMetrics(true)
    .setInternalLogging(false, true)
    .enableWebInstrumentation(true)
    .start();
}

export default appInsights.defaultClient;
