import {cosmosDBService} from '../../cosmosDataManager/cosmosServices.js';
import logger from '../../utils/logger.js';
import config from '../../config/config.js';
import userFunctions from '../../utils/userFunctions.js';
import getExecutionErrors from '../../dmfDataManager/d365Calls/getExecutionErrors.js';
import JSON5 from 'json5';
import errorHandlingFunctions from '../../exceptions/exceptionHandling.js';
import ErrorTypes from '../../exceptions/errorTypes.js';
import generateAccessToken from '../../../src/utils/generateAccessTokenD365.js';
import {addToQueue} from '../../../src/queueManager/asbManager.js';
import MESSAGES from '../../constants/messagesConstants.js';

const d365Config = config.D365_CONFIG;
const baseUrl = d365Config.BASEURL;
const errorUrl = baseUrl.concat(d365Config.DMF_CLIENT.ERROR_URL);
const queueName = config.ASB_CONFIG.QUEUE_NAMES.ASB_STATUS_QUEUE;

/**
 * Common method for all departments
 * @author Subramanyam <c_vsubramanyam@costco.com>
 * @description Takes message as input, fetch the cosmos document, updates the cosmos document based
 * based on the entity status in the message.
 * @param {any} message - topic message
 * @returns {Promise<void>}
 */
export async function updateCosmosWithExecutionResponse(message) {
  const executionId = message.ExecutionGroupId;
  const operationName = message.DataProjectName;
  const correlationId = message.ExecutionGroupId;
  let cosmosList;
  try {
    logger.logInfo({
      correlationId: correlationId,
      operationName: operationName,
      message: `BusinessEvent message ${stringifyCosmosList(message)}`,
      methodInfo: 'updateCosmosWithExecutionResponse',
    });
    let cosmosResponse;
    cosmosResponse = await cosmosDBService.fetchDocumentByExecutionId(executionId, operationName);
    cosmosResponse = await checkForItemLevelCosmosResponse(
      cosmosResponse,
      executionId,
      operationName,
    );
    if (
      !userFunctions.isEmpty(cosmosResponse) &&
      !userFunctions.isEmpty(cosmosResponse.resources)
    ) {
      cosmosList = cosmosResponse.resources[0];
      cosmosList.isFailed = false;
      logger.logInfo({
        correlationId,
        operationName: operationName,
        response: `cosmos data fetch success ${stringifyCosmosList(cosmosList)}`,
        methodInfo: 'updateCosmosWithExecutionResponse',
      });
      const {apiName, id} = await processCosmosListMetadata(cosmosList);
      const mappedConstants = config.DMF_ENTITY_MAPPING[apiName];
      const DMFType = mappedConstants.DMFType;
      const itemIdIndex = mappedConstants.itemIdIndex;
      const findBy = mappedConstants.findBy;
      logger.logInfo({
        correlationId,
        operationName: operationName,
        mappedConstants: mappedConstants,
        methodInfo: 'updateCosmosWithExecutionResponse > processCosmosListMetadata',
      });
      const accessToken = await generateAccessToken(correlationId, operationName);
      for (const key in message) {
        await processEntity({
          key,
          message,
          DMFType,
          cosmosList,
          executionId,
          mappedConstants,
          itemIdIndex,
          findBy,
          operationName,
          id,
          correlationId,
          apiName,
          accessToken,
        });
      }
      if (DMFType === MESSAGES.DMF_TYPE.PARENT_LEVEL && cosmosList.isFailed === false) {
        cosmosList.isSynced = true;
        cosmosList.isUpdatedInMiddleware = false;
        cosmosList.ExecutionStatus = MESSAGES.EXECUTION_STATUS.COMPLETED;
        logger.logInfo({
          correlationId,
          operationName: operationName,
          response: `Success scenario ${stringifyCosmosList(cosmosList)}`,
          methodInfo: 'updateCosmosWithExecutionResponse',
        });
      }
      cosmosDBService.upsert(cosmosList, id, operationName, correlationId);
      const input = {
        site: cosmosResponse.resources[0].DataAreaId,
        warehouseDepartment: cosmosResponse.resources[0].Warehouse,
        queueName: mappedConstants.QueueName,
        d365Status: message.ProjectStatus,
        error: '',
        operationName: operationName,
        reqChannel: cosmosResponse.resources[0].reqChannel,
        correlationId: correlationId,
      };
      logger.logInfo({
        correlationId,
        operationName: operationName,
        response: `Input to status queue ${JSON.stringify(input)}`,
        methodInfo: 'updateCosmosWithExecutionResponse',
      });
      addToQueue(queueName, input);
    } else {
      errorHandlingFunctions.handleErrorResponse(
        operationName,
        '',
        MESSAGES.COSMOSDB.COSMOS_FETCH_NOT_FOUND,
        'updateCosmosWithExecutionResponse',
        ErrorTypes.NOT_FOUND,
        correlationId,
      );
    }
  } catch (err) {
    if (!userFunctions.isEmpty(cosmosList)) {
      cosmosList.isUpdatedInMiddleware = false;
      cosmosList.isFailed = true;
      cosmosList.error = `${MESSAGES.COSMOSDB.COSMOSDB_UPDATE_FAILED} with ${ErrorTypes[err.code]}`;
      cosmosDBService.upsert(cosmosList, cosmosList.id, operationName, correlationId);
    }
    errorHandlingFunctions.handleErrorResponse(
      operationName,
      err,
      MESSAGES.COSMOSDB.COSMOSDB_UPDATE_FAILED,
      'updateCosmosWithExecutionResponse',
      ErrorTypes[err.code],
      correlationId,
    );
  }
}

/**
 * Common method for all APIs
 * @author Subramanyam <c_vsubramanyam@costco.com>
 * @description Stringifies the nested objects
 * @param {any} cosmosResponse - cosmos document from first cosmos fetch call
 * @param {any} executionId - execution ID from business event
 * @param {any} operationName - for logging
 * @returns { Promise<any>}
 */
export function stringifyCosmosList(nestedObjects) {
  return JSON.stringify(nestedObjects, (_, value) => {
    if (typeof value === 'object' && value !== null) {
      return JSON.stringify(value);
    }
    return value;
  });
}

/**
 * Common method for all APIs
 * @author Subramanyam <c_vsubramanyam@costco.com>
 * @description Tries to fetch the cosmos document for the given execution id
 * if parent level fetch return empty response
 * @param {any} cosmosResponse - cosmos document from first cosmos fetch call
 * @param {any} executionId - execution ID from business event
 * @param {any} operationName - for logging
 * @returns { Promise<any>}
 */
async function checkForItemLevelCosmosResponse(cosmosResponse, executionId, operationName) {
  if (userFunctions.isEmpty(cosmosResponse) || userFunctions.isEmpty(cosmosResponse.resources)) {
    logger.logInfo({
      correlationId: operationName,
      operationName: operationName,
      response: `Parent level ${MESSAGES.COSMOSDB.COSMOS_FETCH_NOT_FOUND}`,
      methodName: 'updateCosmosWithExecutionResponse > checkForItemLevelCosmosResponse',
    });
    const possibleItemLists = MESSAGES.BUSINESS_EVENTS_CONSTANTS.POSSIBLE_ITEM_LISTS;
    let cosmosId;
    for (const itemList of possibleItemLists) {
      cosmosId = await cosmosDBService.fetchDocumentByExecutionIdForItemWise(
        executionId,
        operationName,
        itemList,
      );
      if (!userFunctions.isEmpty(cosmosId) && !userFunctions.isEmpty(cosmosId.resources)) {
        break;
      }
    }
    if (userFunctions.isEmpty(cosmosId) && userFunctions.isEmpty(cosmosId.resources)) {
      errorHandlingFunctions.handleErrorResponse(
        operationName,
        '',
        MESSAGES.COSMOSDB.COSMOS_FETCH_NOT_FOUND,
        'updateCosmosWithExecutionResponse > checkForItemLevelCosmosResponse',
        ErrorTypes.NOT_FOUND,
        executionId,
      );
    }
    return cosmosDBService.fetchDocument(cosmosId?.resources[0]?.id, operationName);
  }
  return cosmosResponse;
}

/**
 * Common method for all APIs
 * @author Subramanyam <c_vsubramanyam@costco.com>
 * @description Starting point for dmf calls where all dmf operation update trans and percentage packages,
 * copy files in blob and DMF enpoint calls are performed.
 * @param {any} key - messagee key
 * @param {any} message - business event message
 * @param {any} DMFType - type of DMF call parent level or item level
 * @param {any} cosmosList - cosmos document for execution id
 * @param {any} executionId - to get execution errors from axios call
 * @param {any} mappedConstants - Mapped details for the DMF API
 * @param {any} itemIdIndex - to locat at what index itemId is presnt in d365 response
 * @param {any} findBy - to know the format of the itemId
 * @param {any} operationName - for logging
 * @param {any} id - cosmos unique id
 * @param {any} correlationId - for logging
 * @returns { Promise<void>}
 */
export async function processEntity({
  key,
  message,
  DMFType,
  cosmosList,
  executionId,
  mappedConstants,
  itemIdIndex,
  findBy,
  operationName,
  id,
  correlationId,
  apiName,
  accessToken,
}) {
  if (DMFType === MESSAGES.DMF_TYPE.PARENT_LEVEL) {
    await processParentLevel(message[`${key}Status`], {
      cosmosList,
      executionId,
      itemIdIndex,
      findBy,
      operationName,
      correlationId,
      accessToken,
    });
  } else {
    await processItemLevel(message[`${key}Status`], {
      cosmosList,
      executionId,
      mappedConstants,
      itemIdIndex,
      operationName,
      id,
      correlationId,
      findBy,
      apiName,
      accessToken,
    });
  }
}

/**
 * Common method for all APIs
 * @author Subramanyam <c_vsubramanyam@costco.com>
 * @description Starting point for dmf calls where all dmf operation update trans and percentage packages,
 * copy files in blob and DMF enpoint calls are performed.
 * @param {any} cosmosList - cosmos document for execution id
 * @returns { Promise<{ apiName: any; id: any; }>}
 */
async function processCosmosListMetadata(cosmosList) {
  const id = cosmosList.id;
  const screenNames = id.split('-');
  let apiName = config.COSMOS_SCREEN_TO_API[screenNames[screenNames.length - 1]];
  if (userFunctions.isEmpty(apiName)) {
    // only for save day plan bakery and daily production bakery
    apiName = config.COSMOS_SCREEN_TO_API[screenNames[screenNames.length - 2]];
  }
  if (userFunctions.isEmpty(apiName)) {
    // only for save day plan service deli
    apiName = config.COSMOS_SCREEN_TO_API[screenNames[screenNames.length - 3]];
  }
  cosmosList.apiName = apiName;
  return {apiName, id};
}

/**
 * Common method for all departments
 * @author Subramanyam <c_vsubramanyam@costco.com>
 * @description processes the message checks if the status of the entity is failed then makes
 * axios call to get error details and update comsmos with the same
 * @param {any} status - to check success or failed
 * @param {any} cosmosList - cosmos document for execution id
 * @param {any} executionId - to get execution errors from axios call
 * @param {any} itemIdIndex - to locat at what index itemId is presnt in d365 response
 * @param {any} findBy - to know the format of the itemId
 * @param {any} operationName - for logging
 * @returns { Promise<void> }
 */
async function processParentLevel(
  status,
  {cosmosList, executionId, itemIdIndex, findBy, operationName, correlationId, accessToken},
) {
  if (
    status === MESSAGES.EXECUTION_STATUS.PARTIALLY_SUCCEEDED ||
    status === MESSAGES.EXECUTION_STATUS.FAILED
  ) {
    let d365ErrorResponse = await getExecutionErrors(accessToken, executionId, errorUrl);
    if (userFunctions.isEmpty(d365ErrorResponse)) {
      d365ErrorResponse = [];
    }
    logger.logInfo({
      correlationId,
      operationName: operationName,
      response: stringifyCosmosList(d365ErrorResponse),
      methodInfo: 'updateCosmosWithExecutionResponse > processItemLevel',
    });
    const errorList = parseErrorListResponse(d365ErrorResponse, itemIdIndex);
    const failedItemListMap = getFailedItemsMap(errorList);
    parentLevelCosmosItemListUpdate(cosmosList, failedItemListMap, findBy);
  }
}

/**
 * Common method for all departments
 * @author Subramanyam <c_vsubramanyam@costco.com>
 * @description processes the message checks if the status of the entity is succeeded or failed then makes
 * axios call to get error details and update comsmos with the same
 * @param {any} status - to check success or failed
 * @param {any} cosmosList - cosmos document for execution id
 * @param {any} executionId - to get execution errors from axios call
 * @param {any} mappedConstants - to get API details
 * @param {any} findBy - to know the format of the itemId
 * @param {any} operationName - for logging
 * @param {any} uniqueId - to update cosmos with updated document
 * @returns { Promise<void> }
 */
async function processItemLevel(
  status,
  {
    cosmosList,
    executionId,
    mappedConstants,
    itemIdIndex,
    operationName,
    uniqueId,
    correlationId,
    findBy,
    apiName,
    accessToken,
  },
) {
  if (status === MESSAGES.EXECUTION_STATUS.SUCCEEDED) {
    const keysToUpdate = mappedConstants.successKeys;
    const valuesToUpdate = mappedConstants.successValues;
    itemWiseUpdateCosmosWithApprovedOrFailedStatus(
      cosmosList,
      executionId,
      keysToUpdate,
      valuesToUpdate,
      uniqueId,
      operationName,
    );
  } else if (
    status === MESSAGES.EXECUTION_STATUS.PARTIALLY_SUCCEEDED ||
    status === MESSAGES.EXECUTION_STATUS.FAILED
  ) {
    let d365ErrorResponse = await getExecutionErrors(accessToken, executionId, errorUrl);
    if (userFunctions.isEmpty(d365ErrorResponse)) {
      d365ErrorResponse = [];
    }
    logger.logInfo({
      correlationId,
      operationName: operationName,
      response: stringifyCosmosList(d365ErrorResponse),
      methodInfo: 'updateCosmosWithExecutionResponse > processItemLevel',
    });
    const errorList = parseErrorListResponse(d365ErrorResponse, itemIdIndex);
    const keysToUpdate = mappedConstants.failedKeys;
    const valuesToUpdate = mappedConstants.failedValues;
    const failedItemListMap = getFailedItemsMap(errorList);
    for (let i = 0; i < valuesToUpdate.length; i++) {
      if (valuesToUpdate[i] === 'd365Reason') {
        valuesToUpdate[i] = errorList[0]?.ErrorMessage ?? MESSAGES.COMMON.EMPTY_RESPONSE;
      }
    }
    itemWiseUpdateCosmosWithApprovedOrFailedStatus(
      cosmosList,
      executionId,
      keysToUpdate,
      valuesToUpdate,
      uniqueId,
      operationName,
      failedItemListMap,
      findBy,
      apiName,
    );
  }
}

/**
 *  Common method for all departments
 * @author Subramanyam <c_vsubramanyam@costco.com>
 * @description Takes item list as input and returns Map with itemId as key and item as value
 * @param {any} itemList - to create map
 * @returns {Map<any, any>}
 */
function getFailedItemsMap(itemList) {
  const failedItemListMap = new Map();
  itemList.forEach(item => {
    failedItemListMap.set(item.ItemId, item);
  });
  return failedItemListMap;
}

/**
 * Common method for all departments
 * @author Subramanyam <c_vsubramanyam@costco.com>
 * @description finds the update item in the cosmos document,
 * updates it with keysToUpdate and valuesToUpdate
 * @param {any} cosmosList - cosmos document for updating with d365 response data
 * @param {any} executionId - to get item
 * @param {any} keysToUpdate - to get itemwise details on what to update incase of success or failure
 * @param {any} valuesToUpdate - to get itemwise details on what to update incase of success or failure
 * @param {any} uniqueId - to update cosmos with updated document
 * @param {any} operationName - for logging
 * @returns {Promise<void>}
 */
async function itemWiseUpdateCosmosWithApprovedOrFailedStatus(
  cosmosList,
  executionId,
  keysToUpdate,
  valuesToUpdate,
  uniqueId,
  operationName,
  failedItemListMap,
  findBy,
  apiName,
) {
  for (const key in cosmosList) {
    const value = cosmosList[key];
    if (Array.isArray(value)) {
      cosmosList[key] = updateItemList(
        value,
        executionId,
        keysToUpdate,
        valuesToUpdate,
        apiName,
        failedItemListMap,
        findBy,
      );
    }
  }
  cosmosDBService.upsert(cosmosList, uniqueId, operationName);
}

function updateItemList(
  cosmosItemList,
  executionId,
  keysToUpdate,
  valuesToUpdate,
  apiName,
  failedItemListMap,
  findBy,
) {
  const updatedList = [];
  for (const item of cosmosItemList) {
    let selectedItem;
    if (item.executionId === executionId) {
      selectedItem = item;
    }
    if (selectedItem) {
      updateItemWithValues(item, keysToUpdate, valuesToUpdate, apiName);
      if (findBy) {
        selectedItem.reason = failedItemListMap?.get(selectedItem[findBy])?.ErrorMessage ?? '';
      }
    }
    updatedList.push(item);
  }
  return updatedList;
}

/**
 * Common method for all departments
 * @author Subramanyam <c_vsubramanyam@costco.com>
 * @description finds the failed item using failedItemListMap in the cosmosList and updates
 * it status and reason from d365 responsee
 * @param {any} cosmosList - cosmos document for updating with d365 response data
 * @param {any} failedItemListMap - contains key value pair of failed itemId and items
 * @param {any} findBy - gives excat format of itemId of how it is stored in cosmos
 * @returns {Promise<void>}
 */
async function parentLevelCosmosItemListUpdate(cosmosList, failedItemListMap, findBy) {
  const itemListConfig = MESSAGES.BUSINESS_EVENTS_CONSTANTS.ITEM_CONFIG;

  let cosmosItemList;

  for (const [, propertyName] of Object.entries(itemListConfig)) {
    if (Object.hasOwn(cosmosList, propertyName)) {
      cosmosItemList = cosmosList[propertyName];
      break;
    }
  }

  // only for confirmSODCakeProduction API
  updateBackupItemList(cosmosList, failedItemListMap);

  cosmosList.isSynced = false;
  cosmosList.isUpdatedInMiddleware = true;
  cosmosList.isFailed = true;
  cosmosList.ExecutionStatus = MESSAGES.EXECUTION_STATUS.COMPLETED;

  updateParentLevelItemList(cosmosItemList, failedItemListMap, findBy);

  for (const [, propertyName] of Object.entries(itemListConfig)) {
    if (Object.hasOwn(cosmosList, propertyName)) {
      cosmosList[propertyName] = cosmosItemList;
      break;
    }
  }
}

/**
 * Common method for all departments
 * @author Subramanyam <c_vsubramanyam@costco.com>
 * @description finds the failed item using failedItemListMap in the cosmosList and updates
 * it status and reason from d365 responsee
 * @param {any} cosmosList - cosmos document for updating with d365 response data
 * @param {any} failedItemListMap - contains key value pair of failed itemId and items
 * @param {any} findBy - gives excat format of itemId of how it is stored in cosmos
 * @returns {Promise<void>}
 */
function updateParentLevelItemList(cosmosItemList, failedItemListMap, findBy) {
  for (const item of cosmosItemList) {
    const selectedItem = failedItemListMap.get(item[findBy]);
    if (selectedItem) {
      item.status = MESSAGES.EXECUTION_STATUS.FAILED;
      item.reason = selectedItem.ErrorMessage;
    }

    updateFlavorList(item.FlavorList, failedItemListMap, findBy);
  }
}

/**
 * Common method for all departments
 * @author Subramanyam <c_vsubramanyam@costco.com>
 * @description Updates the flavor item list with status and reason
 * @param {any} cosmosList - cosmos document for updating with d365 response data
 * @param {any} failedItemListMap - contains key value pair of failed itemId and items
 * @param {any} findBy - gives excat format of itemId of how it is stored in cosmos
 * @returns {Promise<void>}
 */
function updateFlavorList(flavorList, failedItemListMap, findBy) {
  if (flavorList && flavorList.length > 0) {
    // Only for mixAndMatch and updateSOD APIs
    for (const flavorItem of flavorList) {
      const selectedFlavorItem = failedItemListMap.get(
        Object.prototype.hasOwnProperty.call(flavorItem, 'FlavorItemId')
          ? flavorItem.FlavorItemId
          : flavorItem[findBy],
      );
      if (selectedFlavorItem) {
        flavorItem.status = MESSAGES.EXECUTION_STATUS.FAILED;
        flavorItem.reason = selectedFlavorItem.ErrorMessage;
      }
    }
  }
}

/**
 * Common method for all departments
 * @author Subramanyam <c_vsubramanyam@costco.com>
 * @description Updates the backUpItemList with the failed status and reason
 * @param {any} cosmosList - cosmos document for updating with d365 response data
 * @param {any} failedItemListMap - contains key value pair of failed itemId and items
 * @returns {Promise<void>}
 */
function updateBackupItemList(cosmosList, failedItemListMap) {
  if (Object.hasOwn(cosmosList, 'backUpItemList')) {
    for (const item of cosmosList.backUpItemList) {
      if (
        failedItemListMap.has(item?.totalProductionWhite?.itemNo) ||
        failedItemListMap.has(item?.totalProductionChoc?.itemNo) ||
        failedItemListMap.has(item?.ordersWhite?.itemNo) ||
        failedItemListMap.has(item?.ordersChoc?.itemNo)
      ) {
        const selectedItem =
          failedItemListMap.get(item?.totalProductionWhite?.itemNo) ||
          failedItemListMap.get(item?.totalProductionChoc?.itemNo) ||
          failedItemListMap.get(item?.ordersWhite?.itemNo) ||
          failedItemListMap.get(item?.ordersChoc?.itemNo);
        item.status = MESSAGES.EXECUTION_STATUS.FAILED;
        item.reason = selectedItem.ErrorMessage;
      }
    }
  }
}

/**
 * Common method for all departments
 * @author Subramanyam <c_vsubramanyam@costco.com>
 * @description updates the item with keys and values
 * @param {any} item - item to be updated with keys and values
 * @param {any} keys - keys in item to update with vlues
 * @param {any} values - values to be updated for the keys in item
 * @returns {<void>}
 */
function updateItemWithValues(item, keys, values, apiName) {
  for (let i = 0; i < keys.length; i++) {
    const key = keys[i];
    const value = values[i];
    for (const field in item) {
      if (field.startsWith(key)) {
        item[field] = value;
      }
    }
  }

  handleSpecialCases(item, apiName);
}

/**
 * Common method for all departments
 * @author Subramanyam <c_vsubramanyam@costco.com>
 * @description updates the keys and values specific to APIs
 * @param {any} item - item to be updated with keys and values
 * @param {any} apiName - the name of the API to be updated
 * @returns {<void>}
 */
function handleSpecialCases(item, apiName) {
  if (
    apiName === 'UPDATE_ADHOC_PRODUCTION_PLAN_BAKERY' ||
    apiName === 'UPDATE_ADHOC_PRODUCTION_PLAN_SERVICE_DELI'
  ) {
    if (
      item.Status === MESSAGES.EXECUTION_STATUS.TITLE_CASE_CONFIRM &&
      item.d365Status === MESSAGES.EXECUTION_STATUS.FAILED
    ) {
      item.Status = MESSAGES.EXECUTION_STATUS.CREATED;
    } else if (
      item.Status === MESSAGES.EXECUTION_STATUS.TITLE_CASE_COMPLETE &&
      item.d365Status === MESSAGES.EXECUTION_STATUS.FAILED
    ) {
      item.Status = MESSAGES.EXECUTION_STATUS.TITLE_CASE_CONFIRM;
    }
  }

  if (apiName === 'CONFIRM_DAILY_NEXT_DAY_BAKERY') {
    if (item.isConfirmed === false) {
      item.isConfirmed = true;
    } else if (item.isConfirmed === true) {
      item.isCompleted = true;
    }
  }
}

/**
 * Common method for all departments
 * @author Subramanyam <c_vsubramanyam@costco.com>
 * @description parses the d365 response to object
 * @param {any} errorList - error responsee from d365
 * @param {any} itemIdIndex - index where itemId in the errorList
 * @returns {<any>}
 */
function parseErrorListResponse(errorList, itemIdIndex) {
  if (userFunctions.isEmpty(errorList)) {
    return [];
  }
  const cleanedJsonString = errorList.replace(/\r/g, '').replace(/\n/g, '');

  const objects = JSON5.parse(cleanedJsonString);

  if (!userFunctions.isEmpty(objects)) {
    for (const obj of objects) {
      const errMessage = obj.RecordId.split(' ');

      if (errMessage.length >= 1) {
        obj.ItemId = obj.RecordId.split(' ')[itemIdIndex];
      } else {
        obj.ItemId = 'N/A';
      }
    }
  }
  return objects;
}
