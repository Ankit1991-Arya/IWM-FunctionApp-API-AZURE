import {parseXmlData, updateXmlPackageFolder, buildXmlData} from '../../fileOperationMethods.js';
import {getXmlFileDataFromBlobStorage} from '../../blobStorageFileManager.js';
import logger from '../../../utils/logger.js';
import MESSAGES from '../../../constants/messagesConstants.js';
import userFunctions from '../../../utils/userFunctions.js';

/**
 * Creating DND updated data list with the request data,updating into xml file and storing into blob storage.
 * @author Aman Jain <c_amanjain@costco.com>
 * @param {any} updateDNDParams - DND item params
 * @param {any} operationName -  For logging
 * @param {any} updateDNDConfig -Config constants
 * @param {any} getFolderInfo - Package template information
 * @param {any} uniqueTransactionId
 * @returns {Promise<void>} - Represent zip file buffer content.
 */
async function updateDNDStatusUpdateXmlData(
  updateDNDParams,
  operationName,
  updateDNDConfig,
  getFolderInfo,
  journalNumber,
  uniqueTransactionId,
) {
  const packageConfig = {
    uniqueFileName: updateDNDConfig.uniqueFileName,
    folderPath: updateDNDConfig.rootFolderPath,
  };

  const DNDParams = await buildUpdateDND(updateDNDParams, journalNumber);

  for (const item of Object.keys(DNDParams)) {
    let filePath;
    const params = DNDParams[item];
    if (item === updateDNDConfig.headerEntity) {
      filePath = updateDNDConfig.headerFilePath;
      packageConfig.xmlFileName = updateDNDConfig.headerXmlFileName;
      packageConfig.entity = updateDNDConfig.headerEntity;
    } else {
      filePath = updateDNDConfig.itemListFilePath;
      packageConfig.xmlFileName = updateDNDConfig.itemListXmlFileName;
      packageConfig.entity = updateDNDConfig.itemListEntity;
    }

    const xmlData = await getXmlFileDataFromBlobStorage(
      filePath,
      operationName,
      uniqueTransactionId,
    );
    const updateDNDJsonData = await parseXmlData(xmlData);
    const writeResponse = await writeUpdatedXmlData(
      updateDNDJsonData,
      params,
      operationName,
      packageConfig,
      getFolderInfo,
      updateDNDConfig,
      uniqueTransactionId,
    );

    logger.logInfo({
      correlationId: uniqueTransactionId,
      operationName,
      message: `${MESSAGES.DMF_CLIENT.XML_DATA_WRITE_SUCCESS} - ${item}`,
      response: writeResponse,
      methodInfo: 'updateDandDTransformer > updateDNDStatusUpdateXmlData',
    });
  }
}

async function writeUpdatedXmlData(
  jsonData,
  DNDParams,
  operationName,
  packageConfig,
  getFolderInfo,
  updateDNDConfig,
  uniqueTransactionId,
) {
  const DNDEntities =
    packageConfig.entity === updateDNDConfig.headerEntity
      ? jsonData.Document.INVENTINVENTORYADJUSTMENTJOURNALHEADERENTITY
      : jsonData.Document.INVENTINVENTORYADJUSTMENTJOURNALENTRYV2ENTITY;
  const updatedXmlData = await buildXmlData(DNDEntities, DNDParams, jsonData);

  logger.logDebug({
    correlationId: uniqueTransactionId,
    operationName,
    response: updatedXmlData,
    methodInfo: 'updateDandDTransformer > writeUpdatedXmlData',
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
 * Returns the combined DND headers and Inventory Adjustments
 * @author Shishir Katiyar <c_skatiyar@costco.com>
 * @param {any} updateDNDParams - Request params
 * @param {any} journalNumber - Journal No
 */
async function buildUpdateDND(updateDNDParams, journalNumber) {
  const updateDandDDataList = {};

  const headerUpdates = await buildUpdateDNDHeaders(updateDNDParams, journalNumber);

  updateDandDDataList.INVENTINVENTORYADJUSTMENTJOURNALHEADERENTITY = headerUpdates;

  const itemListUpdates = await buildUpdateDNDItemList(updateDNDParams, journalNumber);

  updateDandDDataList.INVENTINVENTORYADJUSTMENTJOURNALENTRYV2ENTITY = itemListUpdates;

  return updateDandDDataList;
}

/**
 * Returns a list of DND updates
 * @author Shishir Katiyar <c_skatiyar@costco.com>
 * @param {any} updateDNDParams - Request params
 * @param {any} journalNumber - Journal No
 */
async function buildUpdateDNDItemList(updateDNDParams, journalNumber) {
  const departmentId = userFunctions.getCombinedValue(
    updateDNDParams.warehouseId,
    updateDNDParams.departmentId,
    '-',
  );
  return updateDNDParams?.itemList.flatMap(item => [
    {
      APPROVERID: item.approverId,
      COUNTINGREASONCODE: item.reasonCode,
      INVENTORYQUANTITY: -item.quantity,
      INVENTORYSITEID: updateDNDParams.warehouseId,
      INVENTORYSTATUSID: item.inventoryStatus,
      INVENTORYWAREHOUSEID: departmentId,
      ITEMNUMBER: item.lineItemId,
      JOURNALNAMEID: item.journalId,
      JOURNALNUMBER: journalNumber,
      WAREHOUSELOCATIONID: 'Receiving',
    },
    {
      APPROVERID: item.approverId,
      COUNTINGREASONCODE: item.reasonCode,
      INVENTORYQUANTITY: item.quantity,
      INVENTORYSITEID: updateDNDParams.warehouseId,
      INVENTORYSTATUSID: 'DND',
      INVENTORYWAREHOUSEID: departmentId,
      ITEMNUMBER: item.lineItemId,
      JOURNALNAMEID: item.journalId,
      JOURNALNUMBER: journalNumber,
      WAREHOUSELOCATIONID: 'Receiving',
    },
  ]);
}

/**
 * Returns the Update DND Headers
 * @author Shishir Katiyar <c_skatiyar@costco.com>
 * @param {any} updateDNDParams - Request params
 * @param {any} journalNumber - Journal No
 */
async function buildUpdateDNDHeaders(updateDNDParams, journalNumber) {
  const departmentId = userFunctions.getCombinedValue(
    updateDNDParams.warehouseId,
    updateDNDParams.departmentId,
    '-',
  );

  return updateDNDParams?.itemList.slice(0, 1).map(item => ({
    DEFAULTINVENTORYSITEID: updateDNDParams.warehouseId,
    DEFAULTWAREHOUSEID: departmentId,
    JOURNALNAMEID: item.journalId,
    JOURNALNUMBER: journalNumber,
  }));
}

export default updateDNDStatusUpdateXmlData;
