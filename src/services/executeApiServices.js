import getProcessFunction from '../utils/functionRegistry.js';
import logger from '../utils/logger.js';
import MESSAGES from '../constants/messagesConstants.js';
import MESSAGES_FUNCTIONS from '../constants/messageFunctionConstants.js';
import commonOperations from './common/commonOperations.js';
import generateAccessToken from '../utils/generateAccessTokenD365.js';

/**
 *  Common helper function to invoke api.
 * @author Aman Jain <c_amanjain@costco.com>
 * @description Common Api execute service function for calling specific api function based on task
 *              using function-registry getResolverFunction method
 * @param {any} task - queue message
 */
async function executeService(task) {
  const operationName = task.operationName;
  const uniqueTransactionId = task.correlationId;
  const method = 'executeApiServices > executeService';
  task.accessToken = await generateAccessToken(uniqueTransactionId, operationName);

  const processFunction = getProcessFunction(task.executeFunctionName);

  logger.logInfo({
    correlationId: uniqueTransactionId,
    operationName,
    message: MESSAGES_FUNCTIONS.INVOKE_PROCESS_FUNCTION.message(task.executeFunctionName),
    methodInfo: method,
  });

  const processingResponse = await processFunction(task);

  if (commonOperations.validateResponse(processingResponse, operationName, uniqueTransactionId)) {
    logger.logInfo({
      correlationId: uniqueTransactionId,
      operationName,
      response: `${MESSAGES.COMMON.FETCH_EXECUTION_STATUS_SUCCESS} - ${JSON.stringify(processingResponse)}`,
      methodInfo: method,
    });

    commonOperations.updateExecutionIdInCosmos(task, processingResponse.executionId);
  }
}

export default executeService;
