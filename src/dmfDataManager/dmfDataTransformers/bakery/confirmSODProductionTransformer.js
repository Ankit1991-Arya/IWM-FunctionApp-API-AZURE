import {parseXmlData, updateXmlPackageFolder, buildXmlData} from '../../fileOperationMethods.js';
import {getXmlFileDataFromBlobStorage} from '../../blobStorageFileManager.js';
import logger from '../../../utils/logger.js';
import MESSAGES from '../../../constants/messagesConstants.js';
import userFunctions from '../../../utils/userFunctions.js';

/**
 * Creating Start Of Day updated data list with the request data,updating into xml file and storing into blob storage.
 * @author Shishir Katiyar <c_skatiyar@costco.com>
 * @param {any} updateSODParams - daily forecast params
 * @param {any} operationName -  For logging
 * @param {any} confirmSODProductionConfig -Config constants
 * @param {any} getFolderInfo - Package template information
 * @param {any} uniqueTransactionId
 * @returns {Promise<void>} - Represent zip file buffer content.
 */
async function confirmSODProductionUpdateXmlData(
  updateSODParams,
  operationName,
  confirmSODProductionConfig,
  getFolderInfo,
  uniqueTransactionId,
) {
  const params = await buildXmlConfirmSODProduction(updateSODParams);
  const xmlData = await getXmlFileDataFromBlobStorage(
    confirmSODProductionConfig.filePath,
    operationName,
    uniqueTransactionId,
  );
  const jsonData = await parseXmlData(xmlData);
  const writeResponse = await writeUpdatedXmlData(
    jsonData,
    params,
    operationName,
    confirmSODProductionConfig,
    getFolderInfo,
    uniqueTransactionId,
  );

  logger.logInfo({
    correlationId: uniqueTransactionId,
    operationName,
    message: `${MESSAGES.DMF_CLIENT.XML_DATA_WRITE_SUCCESS}`,
    response: writeResponse,
    methodInfo: 'confirmSODProductionTransformer > confirmSODProductionUpdateXmlData',
  });
}
/**
 * Write updated data in xml file
 * @author Shishir Katiyar <c_skatiyar@costco.com>
 * @param {any} jsonData - Package entity json data
 * @param {any} params - Request params
 * @param {any} operationName -For logging
 * @param {any} packageConfig -Package config
 * @param {any} getFolderInfo -Package template information
 * @returns {Promise<boolean>}
 */
async function writeUpdatedXmlData(
  jsonData,
  params,
  operationName,
  packageConfig,
  getFolderInfo,
  uniqueTransactionId,
) {
  const entities = jsonData.Document.CST_STARTOFDAYENTITY;

  const updatedXmlData = await buildXmlData(entities, params, jsonData);
  logger.logDebug({
    correlationId: uniqueTransactionId,
    operationName,
    response: updatedXmlData,
    methodInfo: 'confirmSODProductionTransformer > writeUpdatedXmlData',
  });
  return updateXmlPackageFolder(
    packageConfig,
    operationName,
    updatedXmlData,
    getFolderInfo,
    uniqueTransactionId,
  );
}
/**
 * Returns a list of confirmSOD updates in XML format
 * @author Shishir Katiyar<c_skatiyar@costco.com>
 * @param {any} updateSODParams - Request params
 */
async function buildXmlConfirmSODProduction(updateSODParams) {
  const departmentId = userFunctions.getCombinedValue(
    updateSODParams.warehouseId,
    updateSODParams.departmentId,
    '-',
  );

  const dayOfWeekUpdateDataList = [];

  const sellableItemUpdates = await buildSellableItemsList(updateSODParams, departmentId);

  const mixAndMatchUpdates = await buildMixAndMatchProduceFlavourQty(updateSODParams, departmentId);

  dayOfWeekUpdateDataList.push(...sellableItemUpdates, ...mixAndMatchUpdates);
  return dayOfWeekUpdateDataList;
}
/**
 * Returns a list of sellable items updates
 * @author Shishir Katiyar <c_skatiyar@costco.com>
 * @param {any} updateSODParams - Request params
 */
export async function buildSellableItemsList(updateSODParams, departmentId) {
  const sellableItemList = [];
  for (const item of updateSODParams.itemList) {
    if (item.mixAndMatch === 'No' && item.flavorList.length === 0) {
      sellableItemList.push({
        DAY: updateSODParams.day,
        ITEMID: item.itemNo,
        SITE: updateSODParams.warehouseId,
        WAREHOUSE: departmentId,
        TRANSDATE: updateSODParams.date + 'T00:00:00',
        MINUNITS: item.minUnits,
        PRODUCEQTY: item.produceQty,
        MIXANDMATCHITEMID: null,
        MIXANDMATCH: 'No',
        FLAVOR: 'No',
        FLAVORPER: null,
      });
    }
  }
  return sellableItemList;
}
/**
 * Returns a list of mix and match item updates
 * @author Shishir Katiyar <c_skatiyar@costco.com>
 * @param {any} updateSODParams - Request params
 */
export async function buildMixAndMatchProduceFlavourQty(updateSODParams, departmentId) {
  const flavorItemList = [];
  for (const item of updateSODParams.itemList) {
    if (item.mixAndMatch === 'Yes' && item.flavorList.length !== 0) {
      for (const flavor of item.flavorList) {
        flavorItemList.push({
          DAY: updateSODParams.day,
          ITEMID: flavor.flavorNo,
          SITE: updateSODParams.warehouseId,
          WAREHOUSE: departmentId,
          TRANSDATE: updateSODParams.date + 'T00:00:00',
          MINUNITS: flavor.minUnits,
          PRODUCEQTY: flavor.produceQty,
          MIXANDMATCHITEMID: item.itemNo,
          MIXANDMATCH: 'No',
          FLAVOR: 'Yes',
          FLAVORPER: null,
        });
      }
    }
  }
  return flavorItemList;
}

export default confirmSODProductionUpdateXmlData;
