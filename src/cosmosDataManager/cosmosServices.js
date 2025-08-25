import cosmosDB from './cosmosDBConnection.js';
import {CosmosDBOperations} from './cosmosDBOperations.js';
import {cosmosConfiguration} from '../config/cosmosConfig.js';
import errorTypes from '../exceptions/errorTypes.js';
import errorHandlingFunctions from '../exceptions/exceptionHandling.js';
import MESSAGES_FUNCTIONS from '../constants/messageFunctionConstants.js';
import MESSAGES from '../constants/messagesConstants.js';
import {TaskList} from './cosmosServicesController.js';
import userFunctions from '../utils/userFunctions.js';
import logger from '../utils/logger.js';

/**
 *  Class to expose cosmos methods for APIs.
 * @author Aman Jain <c_amanjain@costco.com>
 */
const cosmosOps = new CosmosDBOperations(
  cosmosDB.cosmosClient(),
  cosmosConfiguration.databaseId,
  cosmosConfiguration.containerId,
);

const taskList = new TaskList(cosmosOps);

await cosmosOps
  .init(error => {
    handleCosmosInitError(error);
  })
  .catch(error => {
    handleCosmosInitError(error);
  });
/**
 *  Function to handle cosmos db related error.
 * @author Aman Jain <c_amanjain@costco.com>
 * @param {any} error
 */
function handleCosmosInitError(error) {
  errorHandlingFunctions.handleErrorResponse(
    'Cosmos DB Service',
    error,
    MESSAGES.COSMOSDB.COSMOSDB_INITIALIZATION_FAILED,
    'cosmosServices > handleCosmosInitError',
    '',
  );
  throw new Error(MESSAGES.COSMOSDB.COSMOSDB_INITIALIZATION_FAILED);
}

export const cosmosDBService = {
  /**
   *  Function to updat execution id.
   * @author Aman Jain <c_amanjain@costco.com>
   * @param {any} task - queue's message contents
   * @param {any} executionId - DMF import notify response
   */
  updateExecutionId: (task, executionId) => {
    if (userFunctions.isEmpty(task.data?.uniqueId)) {
      const failedMessage = MESSAGES_FUNCTIONS.COSMOS_OPERATION_VALIDATION_FAILED.message(
        'Update Document execution status',
        'Unique Id',
      );
      errorHandlingFunctions.handleErrorResponse(
        task.operationName,
        '',
        failedMessage,
        'cosmosService > updateExecutionId',
        errorTypes.BAD_REQUEST,
        task.correlationId,
      );
      throw new Error(failedMessage);
    }
    taskList.updateExecutionId(task, executionId);
  },
  /**
   *  Function to update journal id.
   * @author Shishir Katiyar <c_skatiyar@costco.com>
   * @param {any} task - Queue message
   * @param {any} journalId - Journal Number generated at middleware
   */
  updateJournalId: (task, journalId) => {
    if (userFunctions.isEmpty(task.data?.uniqueId)) {
      const failedMessage = MESSAGES_FUNCTIONS.COSMOS_OPERATION_VALIDATION_FAILED.message(
        'Journal Updation',
        'Unique Id',
      );
      errorHandlingFunctions.handleErrorResponse(
        task.operationName,
        '',
        failedMessage,
        'cosmosService > updateJournalId',
        errorTypes.BAD_REQUEST,
        task.correlationId,
      );
      throw new Error(failedMessage);
    }
    taskList.updateJournalId(task, journalId);
  },

  /**
   * @author Subramanyam <c_vsubramanyam@costco.com>
   * @description cosmos service to fetch the cosmos document using execution ID
   * @param {any} executionId - to find the cosmos document
   * @param {any} operationName - for logging
   * @returns {Promise<any>}
   */
  fetchDocumentByExecutionId: (executionId, operationName) => {
    if (userFunctions.isEmpty(executionId)) {
      logger.logError({
        operationName,
        errmessage: MESSAGES_FUNCTIONS.COSMOS_OPERATION_VALIDATION_FAILED.message(
          'Parent level Fetch Document ',
          'Execution Id',
        ),
        ...errorTypes.BAD_USER_INPUT,
      });
    }
    return taskList.readDocumentByExecutionId(executionId, operationName);
  },

  /**
   * @author Subramanyam <c_vsubramanyam@costco.com>
   * @description cosmos service to fetch the cosmos document using execution ID
   * @param {any} executionId - to find the cosmos document
   * @param {any} operationName - for logging
   * @returns {Promise<any>}
   */
  fetchDocumentByExecutionIdForItemWise: (executionId, operationName, itemList) => {
    if (userFunctions.isEmpty(executionId)) {
      logger.logError({
        operationName,
        errmessage: MESSAGES_FUNCTIONS.COSMOS_OPERATION_VALIDATION_FAILED.message(
          'Item level Fetch Document',
          'Execution Id',
        ),
        ...errorTypes.BAD_USER_INPUT,
      });
    }
    return taskList.readDocumentByExecutionIdForItemWise(executionId, operationName, itemList);
  },

  /**
   * @author Subramanyam <c_vsubramanyam@costco.com>
   * @description cosmos service to update cosmos with business events response
   * @param {any} document - cosmos document to update
   * @param {any} uniqueId - id of the cosmos document
   * @param {any} operationName - for logging
   * @returns {Promise<any>}
   */
  upsert: (document, uniqueId, operationName, correlationId) => {
    if (userFunctions.isEmpty(uniqueId)) {
      logger.logError({
        operationName,
        errmessage: MESSAGES_FUNCTIONS.COSMOS_OPERATION_VALIDATION_FAILED.message(
          'Update Document',
          'uniqueId',
        ),
        ...errorTypes.BAD_USER_INPUT,
      });
    }
    taskList.upsertDocumentItems(document, uniqueId, operationName, correlationId);
  },

  /**
   * @author Subramanyam <c_vsubramanyam@costco.com>
   * @description cosmos service to fetch cosmos document by unique ID
   * @param {any} uniqueId - id of the cosmos document
   * @param {any} operationName - for logging
   * @returns {Promise<any>}
   */
  fetchDocument: (uniqueId, operationName) => {
    if (userFunctions.isEmpty(uniqueId)) {
      logger.logError({
        operationName,
        errmessage: MESSAGES_FUNCTIONS.COSMOS_OPERATION_VALIDATION_FAILED.message(
          'Fetch Document',
          'unique Id',
        ),
        ...errorTypes.BAD_USER_INPUT,
      });
    }
    return taskList.readDocument(uniqueId, operationName);
  },
};
