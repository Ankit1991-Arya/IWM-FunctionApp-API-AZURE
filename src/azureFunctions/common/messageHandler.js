import logger from '../../utils/logger.js';
import userFunctions from '../../utils/userFunctions.js';
import MESSAGES from '../../constants/messagesConstants.js';
import executeService from '../../services/executeApiServices.js';
import ErrorTypes from '../../exceptions/errorTypes.js';
import errorHandlingFunctions from '../../exceptions/exceptionHandling.js';
import config from '../../config/config.js';
import {addToQueue} from '../../queueManager/asbManager.js';

/**
 *  Common helper handle queue message function to invoke api.
 * @author Aman Jain <c_amanjain@costco.com>
 * @param {any} message - queue message
 * @param {any} context
 */
async function handleQueueMessage(message, context) {
  const operationName = message.operationName ?? context.functionName;
  const methodName = 'messageHandler > handleQueueMessage';
  try {
    if (userFunctions.isEmpty(message)) {
      const failedMessage = `${MESSAGES.COMMON.MESSAGE_NOT_FOUND_IN_QUEUE} - queueName:${context.options.trigger.queueName}`;
      errorHandlingFunctions.handleErrorResponse(
        operationName,
        '',
        failedMessage,
        methodName,
        ErrorTypes.NOT_FOUND,
      );
    } else {
      message.correlationId = userFunctions.generateCorrelationId(message);
      message.accessToken = '';
      logger.logInfo({
        correlationId: message.correlationId,
        operationName,
        queueName: context.options.trigger.queueName,
        request: message,
      });

      await executeService(message);
    }
  } catch (error) {
    errorHandlingFunctions.handleErrorResponse(
      operationName,
      error,
      'Error',
      methodName,
      '',
      message.correlationId,
    );
    const queueName = config.ASB_CONFIG.QUEUE_NAMES.ASB_STATUS_QUEUE;
    const task = {
      site: message.data.site,
      warehouseDepartment: userFunctions.getCombinedValue(
        message.data.warehouseId,
        message.data.departmentId,
        '-',
      ),
      queueName: message.queueName,
      d365Status: MESSAGES.EXECUTION_STATUS.FAILED,
      error: JSON.stringify(error),
      operationName: operationName,
      reqChannel: message.reqChannel,
      correlationId: message.correlationId,
    };
    addToQueue(queueName, task);
  }
}

export default handleQueueMessage;
