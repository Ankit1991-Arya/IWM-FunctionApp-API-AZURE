import logger from '../utils/logger.js';
import MESSAGES from '../constants/messagesConstants.js';
import {
  cosmosItemConstantsFilter,
  cosmosItemListConstantsFilter,
  taskPaths,
} from '../constants/cosmosItemConstants.js';
import userFunctions from '../utils/userFunctions.js';
/**
 *  Class to keep all the operations with business logic related to cosmos database.
 * @author Aman Jain <c_amanjain@costco.com>
 */
export class TaskList {
  constructor(daoTasks) {
    this.daoTasks = daoTasks;
  }
  /**
   *  Function to read the data.
   * @author Aman Jain <c_amanjain@costco.com>
   * @param {any} uniqueId
   * @param {any} operationName
   * @param {any} uniqueTransactionId
   * @returns {Promise<any>}
   */
  async readDocument(uniqueId, operationName, uniqueTransactionId) {
    const querySpec = {
      query: 'SELECT * FROM c WHERE c.id=@id',
      parameters: [
        {
          name: '@id',
          value: uniqueId,
        },
      ],
    };
    return this.daoTasks.find(querySpec, operationName, uniqueTransactionId);
  }

  /**
   *  Function to update execution id.
   * @author Aman Jain <c_amanjain@costco.com>
   * Modified By:
   * @author B Govinda Narendra <c_bnarendra@costco.com>,
   * @description This function stores the generated executionId at either itemLevel or the Parent level.
   * @param {any} task
   * @param {any} executionId
   */
  async updateExecutionId(task, executionId) {
    const isExecutionIdAtItemLevel = task?.isExecutionIdAtItemLevel ?? false;
    const isProductionPlan = task?.isProductionPlan ?? false;
    const isPullType = task?.isPullType ?? false;
    const uniqueId = task.data.uniqueId;
    const operationName = task.operationName;
    const uniqueTransactionId = task.correlationId;
    const channelValue = userFunctions.getReqChannel(task);
    const methodName = 'cosmosServicesController > updateExecutionId';

    const cosmosDoc = await this.readDocument(uniqueId, operationName, uniqueTransactionId);
    if (cosmosDoc && cosmosDoc.resources && cosmosDoc.resources.length > 0) {
      const doc = cosmosDoc.resources[0];
      doc.correlationId = uniqueTransactionId;
      doc.reqChannel = channelValue;
      if (isExecutionIdAtItemLevel) {
        await this.updateItemLevelId(doc, task, executionId);
      } else if (isProductionPlan) {
        await this.updateDailyProductionItems(doc, task, executionId);
      } else if (isPullType) {
        await this.updatePullTypeItem(doc, task, executionId);
      } else {
        doc.executionId = executionId;
        await this.daoTasks.upsert(doc, uniqueId, operationName, uniqueTransactionId);
        logger.logInfo({
          correlationId: uniqueTransactionId,
          operationName: operationName,
          message: MESSAGES.COSMOSDB.COSMOS_UPDATE,
          methodInfo: methodName,
        });
      }
    } else {
      logger.logWarning({
        correlationId: uniqueTransactionId,
        operationName: operationName,
        message: MESSAGES.COSMOSDB.COSMOS_FETCH_NOT_FOUND,
        methodInfo: methodName,
      });
    }
  }
  /**
   *  Function to update journal id.
   * @author Shishir Katiyar <c_skatiyar@costco.com>
   * @param {any} task
   * @param {any} journalNumber
   */
  async updateJournalId(task, journalNumber) {
    const methodName = 'cosmosServicesController > updateJournalId';
    const cosmosDoc = await this.readDocument(
      task.data.uniqueId,
      task.operationName,
      task.correlationId,
    );
    if (cosmosDoc && cosmosDoc.resources && cosmosDoc.resources.length > 0) {
      const doc = cosmosDoc.resources[0];
      await this.updateItemLevelId(doc, task, journalNumber);
    } else {
      logger.logWarning({
        correlationId: task.correlationId,
        operationName: task.operationName,
        message: MESSAGES.COSMOSDB.COSMOS_FETCH_NOT_FOUND,
        methodInfo: methodName,
      });
    }
  }

  /**
   *  Function to update the execution id of daily production items.
   * @author B Govinda Narendra <c_bnarendra@costco.com>,
   * @description This function is to fetch the matching item based on pull type from cosmos and update the execution id
   * @param {any} cosmosDoc
   * @param {any} task
   * @param {any} executionId
   * @returns void
   */
  async updateDailyProductionItems(cosmosDoc, task, executionId) {
    const pullType = task?.pullType;
    // Fetch itemlist from cosmos db based on cosmosItemListConstantsFilter
    const cosmosItemList = userFunctions.getItemList(cosmosDoc, cosmosItemListConstantsFilter);
    if (userFunctions.isEmpty(cosmosItemList)) {
      logger.logWarning({
        correlationId: task.correlationId,
        operationName: task.operationName,
        message: MESSAGES.COSMOSDB.FAILED_TO_FETCH_ITEMLIST,
        methodInfo: 'cosmosServiceController > updateDailyProductionItems > getItemList',
      });
    }
    // Fetch item number from task based on task path
    const itemNo = userFunctions.getItemNoFromTask(task, taskPaths);
    if (userFunctions.isEmpty(itemNo)) {
      logger.logWarning({
        correlationId: task.correlationId,
        operationName: task.operationName,
        message: MESSAGES.COSMOSDB.FAILED_TO_FETCH_ITEMNO,
        methodInfo: 'cosmosServiceController > updateDailyProductionItems > getItemNoFromTask',
      });
    }
    //  To fetch the item details based on itemNos from cosmos
    const cosmosObj = userFunctions.findItemWithDynamicPropertyProductionPlan(
      cosmosItemList,
      itemNo,
      pullType,
    );

    if (cosmosObj) {
      cosmosObj.executionId = executionId;
    }
    await this.daoTasks.upsert(
      cosmosDoc,
      task.data.uniqueId,
      task.operationName,
      task.correlationId,
    );
    logger.logInfo({
      correlationId: task.correlationId,
      operationName: task.operationName,
      message: MESSAGES.COSMOSDB.COSMOS_UPDATE,
      methodInfo: 'cosmosServiceController > updateDailyProductionItems',
    });
  }

  /**
   *  Function to update the execution/journal id for all item level APIs.
   * @author B Govinda Narendra <c_bnarendra@costco.com>,
   * @description This function is to fetch the matching item from cosmos and update the execution id/journal id at item level
   * @param {any} cosmosDoc
   * @param {any} task
   * @param {any} id
   * @returns void
   */
  async updateItemLevelId(cosmosDoc, task, id) {
    // Fetch itemlist from cosmos db based on cosmosItemListConstantsFilter
    const cosmosItemList = userFunctions.getItemList(cosmosDoc, cosmosItemListConstantsFilter);
    if (userFunctions.isEmpty(cosmosItemList)) {
      logger.logWarning({
        correlationId: task.correlationId,
        operationName: task.operationName,
        message: MESSAGES.COSMOSDB.FAILED_TO_FETCH_ITEMLIST,
        methodInfo: 'cosmosServicesController > updateItemLevelExecutionId > getItemList',
      });
    }
    // Fetch all item nos from task based on task path and cosmosItemConstantsFilter
    const itemNos = userFunctions.getItemNosFromTask(task, taskPaths, cosmosItemConstantsFilter);
    if (userFunctions.isEmpty(itemNos)) {
      logger.logWarning({
        correlationId: task.correlationId,
        operationName: task.operationName,
        message: MESSAGES.COSMOSDB.FAILED_TO_FETCH_ITEMNO,
        methodInfo: 'cosmosServicesController > updateItemLevelExecutionId > getItemNosFromTask',
      });
    }
    //  To fetch the item details based on itemNos from cosmos
    const itemsToUpdate = userFunctions.findItemWithDynamicProperty(
      cosmosItemList,
      cosmosItemConstantsFilter,
      itemNos,
    );
    if (itemsToUpdate.length > 0) {
      if (task.isUpdateDND) {
        itemsToUpdate.forEach(item => {
          item.Status = MESSAGES.EXECUTION_STATUS.INPROGRESS;
          item.ApproverId = task.data.itemList[0].approverId;
          item.JournalNumber = id;
        });
      } else {
        itemsToUpdate.forEach(item => {
          item.executionId = id;
        });
      }
      task.isUpdateDND = false;
    }
    await this.daoTasks.upsert(
      cosmosDoc,
      task.data.uniqueId,
      task.operationName,
      task.correlationId,
    );
    logger.logInfo({
      correlationId: task.correlationId,
      operationName: task.operationName,
      message: MESSAGES.COSMOSDB.COSMOS_UPDATE,
      methodInfo: 'cosmosServicesController > updateItemLevelExecutionId',
    });
  }

  /**
   *  Function to update the execution id of daily production items for bakery for different pull types.
   * @author Shishir Katiyar <c_skatiyar@costco.com>,
   * @description This function is to fetch the matching item from cosmos and update the execution id at item level
   * @param {any} cosmosDoc
   * @param {any} task
   * @param {any} executionId
   * @returns void
   */
  async updatePullTypeItem(cosmosDoc, task, executionId) {
    const updateItem = task.data.itemList[0];
    const typeOfOperation = task.data.typeOfOperation;
    const pullKey = userFunctions.getPullKey(typeOfOperation);
    const itemIndex = userFunctions.findItemIndexFromCosmos(cosmosDoc, updateItem, pullKey);
    cosmosDoc.itemList[itemIndex].executionId = executionId;
    await this.daoTasks.upsert(
      cosmosDoc,
      task.data.uniqueId,
      task.operationName,
      task.correlationId,
    );
    logger.logInfo({
      correlationId: task.correlationId,
      operationName: task.operationName,
      message: MESSAGES.COSMOSDB.COSMOS_UPDATE,
      methodInfo: 'cosmosServicesController > updateItemLevelExecutionId',
    });
  }

  /**
   * @author Subramanyam <c_vsubramanyam@costco.com>
   * @description cosmos controller to fetch the cosmos document using execution ID
   * @param {any} executionId - to find the cosmos document
   * @param {any} operationName - for logging
   * @returns {Promise<any>}
   */
  async readDocumentByExecutionId(executionId, operationName) {
    const querySpec = {
      query: 'SELECT * FROM c WHERE c.executionId=@id',
      parameters: [
        {
          name: '@id',
          value: executionId,
        },
      ],
    };
    return this.daoTasks.find(querySpec, operationName);
  }

  /**
   * @author Subramanyam <c_vsubramanyam@costco.com>
   * @description cosmos controller to fetch the cosmos document using execution ID
   * @param {any} executionId - to find the cosmos document
   * @param {any} operationName - for logging
   * @returns {Promise<any>}
   */
  async readDocumentByExecutionIdForItemWise(executionId, operationName, itemList) {
    const querySpec = {
      query: `SELECT p.id FROM c p JOIN t IN p.${itemList} where t.executionId = @id`,
      parameters: [
        {
          name: '@id',
          value: executionId,
        },
      ],
    };
    return this.daoTasks.find(querySpec, operationName);
  }

  /**
   * @author Subramanyam <c_vsubramanyam@costco.com>
   * @description cosmos controller to fetch cosmos document by unique ID
   * @param {any} uniqueId - id of the cosmos document
   * @param {any} operationName - for logging
   * @returns {Promise<any>}
   */
  async upsertDocumentItems(document, uniqueId, operationName) {
    this.daoTasks.upsert(document, uniqueId, operationName);
  }
}
