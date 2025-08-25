import config from '../config/config.js';
import {ServiceBusClient} from '@azure/service-bus';
import errorHandlingFunctions from '../exceptions/exceptionHandling.js';
import messages from '../constants/messagesConstants.js';
import logger from '../utils/logger.js';
import ErrorTypes from '../exceptions/errorTypes.js';

/**
 * Common method for all departments
 * @author Subramanyam <c_vsubramanyam@costco.com>
 * @description Takes task which contains details of the execution response from the d365
 * and puts it in the status queue
 * @param {any} queueName
 * @param {any} task
 * @returns {<void>}
 */
export async function addToQueue(queueName, task) {
  try {
    const connectionString = process.env[config.ASB_CONFIG.CONNECTION_NAME];
    const serviceBusClient = new ServiceBusClient(connectionString);
    const sender = serviceBusClient.createSender(queueName);
    const message = {body: task};

    await sender.sendMessages(message);
    await sender.close();
  } catch (error) {
    logger.logDebug({
      correlationId: task.correlationId,
      operationName: task.operationName,
      message: `Error occured while adding task to queue ${JSON.stringify(task)}`,
      methodInfo: 'addToQueue',
    });
    errorHandlingFunctions.handleErrorResponse(
      task.operationName,
      error,
      messages.COMMON.FAILED_TO_ADD_TO_QUEUE,
      'addToQueue',
      ErrorTypes[error.code],
    );
  }
}
