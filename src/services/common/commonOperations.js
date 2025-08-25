import {cosmosDBService} from '../../cosmosDataManager/cosmosServices.js';
import logger from '../../utils/logger.js';
import MESSAGES from '../../constants/messagesConstants.js';
import userFunctions from '../../utils/userFunctions.js';
import ErrorTypes from '../../exceptions/errorTypes.js';
import errorHandlingFunctions from '../../exceptions/exceptionHandling.js';

/**
 * Common operations for DMF Api
 * @author Aman Jain <c_amanjain@costco.com>
 */
const commonOperations = {
  /**
   * Common function to validate API response.
   * @author Aman Jain <c_amanjain@costco.com>
   * @param {any} processingResponse - Final Api process function response
   * @param {any} operationName - used for logging
   * @param {any} uniqueTransactionId - correlationId for logging
   * @returns {boolean}
   */
  validateResponse: (processingResponse, operationName, uniqueTransactionId) => {
    let isValidate = true;
    const methodName = 'commonOperations > ValidateResponse';
    if (userFunctions.isEmpty(processingResponse)) {
      errorHandlingFunctions.handleErrorResponse(
        operationName,
        '',
        MESSAGES.COMMON.FETCH_EXECUTION_STATUS_FAILED,
        methodName,
        ErrorTypes.NOT_FOUND,
        uniqueTransactionId,
      );
      isValidate = false;
    }

    if (isValidate && processingResponse.status === MESSAGES.EXECUTION_STATUS.ERROR) {
      const failedMessage = `${MESSAGES.COMMON.FETCH_EXECUTION_STATUS_FAILED} - ${JSON.stringify(processingResponse)}`;
      errorHandlingFunctions.handleErrorResponse(
        operationName,
        '',
        failedMessage,
        methodName,
        ErrorTypes.BAD_REQUEST,
        uniqueTransactionId,
      );
      throw new Error(processingResponse.error);
    }

    return isValidate;
  },
  /**
   * Common function to update execute id in cosmos db.
   * @author Aman Jain <c_amanjain@costco.com>
   * @param {any} uniqueId - ex.20240528-US-1080-62-cdf
   * @param {any} executionId - get by dmf calls
   * @param {any} operationName - For logs
   * @param {any} uniqueTransactionId - correlationId for logging
   */

  updateExecutionIdInCosmos: (task, executionId) => {
    const operationName = task.operationName;

    const uniqueTransactionId = task.correlationId;

    cosmosDBService.updateExecutionId(task, executionId);

    logger.logInfo({
      correlationId: uniqueTransactionId,
      operationName,
      response: `${MESSAGES.COSMOSDB.COSMOSDB_SUCCESS}`,
      methodInfo: 'commonOperations > updateExecutionIdInCosmos',
    });
  },

  /**
   * Common function to update execute id in cosmos db.
   * @author Shishir Katiyar <c_skatiyar@costco.com>
   * @param {any} task - Queue Message
   * @param {any} journalId - Journal Number
   */
  updateJournalIdInCosmos: (task, journalId) => {
    const operationName = task.operationName;

    const uniqueTransactionId = task.correlationId;

    cosmosDBService.updateJournalId(task, journalId);

    logger.logInfo({
      correlationId: uniqueTransactionId,
      operationName,
      response: `${MESSAGES.COSMOSDB.COSMOSDB_SUCCESS_JOURNAL}`,
      methodInfo: 'commonOperations > updateJournalIdInCosmos',
    });
  },
};
export default commonOperations;
