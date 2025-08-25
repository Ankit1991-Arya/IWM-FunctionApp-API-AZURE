import logger from '../utils/logger.js';
import MESSAGES from '../constants/messagesConstants.js';
import errorHandlingFunctions from '../exceptions/exceptionHandling.js';

/**
 *  Class to keep all the operations related to cosmos database.
 * @author Aman Jain <c_amanjain@costco.com>
 */
export class CosmosDBOperations {
  constructor(cosmosClient, databaseId, containerId) {
    this.client = cosmosClient;
    this.databaseId = databaseId;
    this.collectionId = containerId;
  }
  /**
   *  Init function to set databaseid and containerid.
   * @author Aman Jain <c_amanjain@costco.com>
   */
  async init() {
    this.database = await this.client.database(this.databaseId);
    this.container = await this.database.container(this.collectionId);
  }
  /**
   *  Find function to fetch the data according to query from cosmos db.
   * @author Aman Jain <c_amanjain@costco.com>
   * @param {any} querySpec -Search cosmos query
   * @param {any} operationName -For logging
   * @param {any} uniqueTransactionId - CorrelationId for logging
   */
  async find(querySpec, operationName, uniqueTransactionId) {
    const methodName = 'cosmosDBOperations > find';
    try {
      const document = this.container.items.query(querySpec).fetchAll();

      logger.logDebug({
        correlationId: uniqueTransactionId,
        operationName,
        response: document,
        message: MESSAGES.COSMOSDB.COSMOS_FETCH_SUCCESS,
        methodInfo: methodName,
      });

      logger.logInfo({
        correlationId: uniqueTransactionId,
        operationName,
        message: MESSAGES.COSMOSDB.COSMOS_FETCH_SUCCESS,
        methodInfo: methodName,
      });

      return document;
    } catch (error) {
      errorHandlingFunctions.handleErrorResponse(
        operationName,
        error,
        MESSAGES.COSMOSDB.COSMOS_FETCH_NOT_FOUND,
        methodName,
        '',
        uniqueTransactionId,
      );

      throw new Error(MESSAGES.COSMOSDB.COSMOS_FETCH_NOT_FOUND);
    }
  }
  /**
   *  Upsert function to update the data.
   * @author Aman Jain <c_amanjain@costco.com>
   * @param {any} cosmosDoc - Cosmos document
   * @param {any} uniqueId - partition key
   * @param {any} operationName -For logging
   * @param {any} uniqueTransactionId - CorrelationId for logging
   */
  async upsert(cosmosDoc, uniqueId, operationName, uniqueTransactionId) {
    const methodName = 'cosmosDBOperations > upsert';
    try {
      this.container.items.upsert(cosmosDoc, uniqueId);

      logger.logDebug({
        correlationId: uniqueTransactionId,
        operationName,
        data: cosmosDoc,
        message: MESSAGES.COSMOSDB.COSMOSDB_UPDATE_SUCCESS,
        methodInfo: methodName,
      });

      logger.logInfo({
        correlationId: uniqueTransactionId,
        operationName,
        message: MESSAGES.COSMOSDB.COSMOSDB_UPDATE_SUCCESS,
        methodInfo: methodName,
      });
    } catch (error) {
      errorHandlingFunctions.handleErrorResponse(
        operationName,
        error,
        MESSAGES.COSMOSDB.COSMOSDB_UPDATE_FAILED,
        methodName,
        '',
        uniqueTransactionId,
      );
      throw new Error(MESSAGES.COSMOSDB.COSMOSDB_UPDATE_FAILED);
    }
  }
}
