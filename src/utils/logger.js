import appInsights from './appInsightsLogConfig.js';
import config from '../config/config.js';
import ErrorTypes from '../exceptions/errorTypes.js';
import MESSAGES from '../constants/messagesConstants.js';
import winstonLogger from './localLogConfig.js';
import errorHandlingFunctions from '../exceptions/exceptionHandling.js';
import userFunctions from './userFunctions.js';

const appInsightsLogging = config.APPINSIGHTS_LOGGING;
const localLogging = config.LOCAL_LOGGING;
const logSource = 'IWM-FunctionApp-API';

const LOG_TYPE = Object.freeze({
  REQUEST: {
    type: 'REQUEST',
    message: 'Request Sent',
  },
  RESPONSE: {
    type: 'RESPONSE',
    message: 'Response Sent',
  },
  ERROR: {
    type: 'ERROR',
    message: 'Error',
  },
  WARNING: {
    type: 'WARNING',
    message: 'Warning',
  },
  AUDIT: {
    type: 'AUDIT',
    message: 'Audit Message',
  },
  DEBUG: {
    type: 'DEBUG',
    message: 'Debug',
  },
  INFO: {
    type: 'INFO',
    message: 'Info',
  },
});

const logger = {
  logRequest: customDimensions => loggerFunction(LOG_TYPE.REQUEST, customDimensions),
  logResponse: customDimensions => loggerFunction(LOG_TYPE.RESPONSE, customDimensions),
  logError: customDimensions => loggerFunction(LOG_TYPE.ERROR, customDimensions),
  logWarning: customDimensions => loggerFunction(LOG_TYPE.WARNING, customDimensions),
  logAuditMessage: customDimensions => loggerFunction(LOG_TYPE.AUDIT, customDimensions),
  logInfo: customDimensions => loggerFunction(LOG_TYPE.INFO, customDimensions),
  logDebug: customDimensions => loggerFunction(LOG_TYPE.DEBUG, customDimensions),
};

/**
 * Logging functions to capture all the logs.
 * @author Aman Jain <c_amanjain@costco.com>
 * @description Outputs logging to AppInsights and locally to logs.log if logging constants are set to true in the project.
 * @param {any} logType Represent LOG_TYPE enum defined above.
 * @param {any} customDimensions Represent log body.
 * @returns {void}
 */
function loggerFunction(logType, customDimensions) {
  const uniqueTransactionId = userFunctions.generateCorrelationId(customDimensions);
  if (LOG_TYPE[logType] === 'undefined') {
    errorHandlingFunctions.handleErrorResponse(
      'Logger error',
      '',
      MESSAGES.INVALID_LOG_TYPE,
      'logger > loggerFunction',
      ErrorTypes.INVALID_LOG_TYPE,
      uniqueTransactionId,
    );
  }
  if (config.APPINSIGHTS_LOGGING && appInsightsLogging) {
    if (
      logType.type !== LOG_TYPE.DEBUG.type ||
      (logType.type === LOG_TYPE.DEBUG.type && config.DEBUG_LOGGING)
    ) {
      appInsightsLogger(logType, customDimensions, uniqueTransactionId);
    }
  }
  if (config.LOCAL_LOGGING && localLogging) {
    localLogger(logType, customDimensions, uniqueTransactionId);
  }
}

/**
 * Logging functions to capture logs in azure application insights.
 * @author Aman Jain <c_amanjain@costco.com>
 * @description Outputs logging to AppInsights if logging constants are set to true in the project.
 * @param {any} logType Represent LOG_TYPE enum defined above.
 * @param {any} customDimensions Represent log body.
 * @returns {void}
 */
function appInsightsLogger(logType, customDimensions, uniqueTransactionId) {
  let name;
  if (customDimensions.operationName) {
    name = customDimensions.operationName;
  } else {
    name = logType.message;
  }

  switch (logType) {
    case LOG_TYPE.ERROR:
      appInsights.trackException({
        exception: new Error(customDimensions.errorMessage ?? logType.message),
        properties: {
          source: logSource,
          correlationId: uniqueTransactionId,
        },
      });
      break;
    case LOG_TYPE.REQUEST:
      appInsights.trackRequest({
        name,
        properties: {
          ...customDimensions,
          source: logSource,
          correlationId: uniqueTransactionId,
        },
      });
      break;
    default:
      appInsights.trackEvent({
        name,
        properties: {
          ...customDimensions,
          source: logSource,
          correlationId: uniqueTransactionId,
        },
      });
  }
}

/**
 * Logging functions to capture logs locally.
 * @author Aman Jain <c_amanjain@costco.com>
 * @description Outputs logging to locally to logs.log file if logging constants are set to true in the project.
 * @param {any} logType Represent LOG_TYPE enum defined above.
 * @param {any} customDimensions Represent log body.
 * @returns {void}
 */
function localLogger(logType, customDimensions, uniqueTransactionId) {
  if (logType === LOG_TYPE.ERROR) {
    winstonLogger.error({
      ...customDimensions,
      source: logSource,
      correlationId: uniqueTransactionId,
    });
  } else {
    winstonLogger.info(logType.message + ': ', {
      ...customDimensions,
      source: logSource,
      correlationId: uniqueTransactionId,
    });
  }
}

export default logger;
