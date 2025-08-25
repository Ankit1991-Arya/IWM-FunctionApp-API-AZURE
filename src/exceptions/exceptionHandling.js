import {AxiosError} from 'axios';
import {ErrorResponse} from '@azure/cosmos';
import errorTypes from './errorTypes.js';
import logger from '../utils/logger.js';
import {ServiceBusError} from '@azure/service-bus';
import userFunctions from '../utils/userFunctions.js';
/**
 * Exception handling
 * @author Aman Jain <c_amanjain@costco.com>
 */
const errorHandlingFunctions = {
  /**
   * Exception handling main method
   * @author Aman Jain <c_amanjain@costco.com>
   * @param {any} operationName -for logging
   * @param {any} err -actual error
   * @param {any} message - user defined message
   * @param {any} type - user defined log type
   * @param {any} uniqueTransactionId
   */
  handleErrorResponse: (operationName, err, message, methodName, logType, uniqueTransactionId) => {
    let errorType = logType;
    let errMessage = message;

    if (!userFunctions.isEmpty(err)) {
      errorType = errorHandlingFunctions.getSpecificErrorCodeBlock(err);
      errMessage = `${message} - ${err.message}`;
    }

    logger.logError({
      correlationId: uniqueTransactionId,
      operationName,
      errorMessage: errMessage,
      methodInfo: methodName,
      ...errorType,
    });
  },
  /**
   * To get specific error code and status for exception handling
   * @author Aman Jain <c_amanjain@costco.com>
   * @description Method is handling all type of error like cosmosdb,azure,axios,file related.
   * @param {any} err -actual error
   * @returns {any} - Represent object of error code and error status
   */
  getSpecificErrorCodeBlock: err => {
    if (err instanceof ErrorResponse) {
      return {
        errorCode: err.body.code,
        errorStatus: err.code,
      };
    } else if (err instanceof ServiceBusError) {
      return errorTypes.SERVICE_BUS_ERROR[err.code];
    } else if (err instanceof AxiosError) {
      return errorHandlingFunctions.getAxiosErrorType(err);
    } else if (err instanceof TypeError) {
      return errorTypes.BAD_REQUEST;
    } else if (err instanceof ReferenceError) {
      return errorTypes.METHOD_NOT_ALLOWED;
    } else if (err instanceof SyntaxError) {
      return errorTypes.BAD_REQUEST;
    } else if (err.code === 'ENOENT') {
      return errorTypes.NOT_FOUND;
    } else {
      return errorHandlingFunctions.getErrorType(err);
    }
  },
  /**
   * To get axios error code and status for exception handling
   * @author Aman Jain <c_amanjain@costco.com>
   * @param {any} err -actual error
   * @returns {any} - Represent object of error code and error status
   */
  getAxiosErrorType: err => {
    if (err.response) {
      return {
        errorCode: err.response?.statusText ?? err.code,
        errorStatus: err.response?.status ?? errorTypes.AXIOS_ERROR[err.code].errorStatus,
      };
    } else if (err.request) {
      return {
        errorCode: err.request?.statusMessage ?? err.code,
        errorStatus: err.request?.statusCode ?? errorTypes.AXIOS_ERROR[err.code].errorStatus,
      };
    } else {
      return errorTypes.AXIOS_ERROR[err.code];
    }
  },
  /**
   * To get error types for exception handling
   * @author Aman Jain <c_amanjain@costco.com>
   * @param {any} err -actual error
   * @returns {{errorCode: string;errorStatus: number;}}
   */
  getErrorType: err => {
    const status = err.response?.status;
    switch (status) {
      case errorTypes.FORBIDDEN.errorStatus:
        return errorTypes.FORBIDDEN;
      case errorTypes.BAD_REQUEST.errorStatus:
        return errorTypes.BAD_REQUEST;
      case errorTypes.NOT_FOUND.errorStatus:
        return errorTypes.NOT_FOUND;
      default:
        return errorTypes.INTERNAL_SERVER_ERROR;
    }
  },
};

export default errorHandlingFunctions;
