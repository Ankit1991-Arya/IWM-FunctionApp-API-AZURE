import {parseXmlData, updateXmlPackageFolder, buildXmlData} from '../../fileOperationMethods.js';
import {getXmlFileDataFromBlobStorage} from '../../blobStorageFileManager.js';
import logger from '../../../utils/logger.js';
import MESSAGES from '../../../constants/messagesConstants.js';
import userFunctions from '../../../utils/userFunctions.js';

/**
 * Creating daily production plan updated data list with the request data,updating into xml file and storing into blob storage.
 * @author Aman Bhardwaj <c_amanbhardwaj@costco.com>
 * @param {any} adjustDailyParams - daily production plan params
 * @param {any} operationName -  For logging
 * @param {any} dailyProductionPlanConfig -Config constants
 * @param {any} getFolderInfo - Package template information
 * @param {any} uniqueTransactionId
 * @returns {Promise<void>} - Represent zip file buffer content.
 */

async function dailyProductionPlanUpdateXmlData(
  adjustDailyParams,
  operationName,
  dailyProductionPlanConfig,
  getFolderInfo,
  uniqueTransactionId,
) {
  const packageConfig = {
    uniqueFileName: dailyProductionPlanConfig.uniqueFileName,
    xmlFileName: dailyProductionPlanConfig.xmlFileName,
    folderPath: dailyProductionPlanConfig.rootFolderPath,
  };

  const dailyProductionPlanParams = await buildXmlDailyProductionList(adjustDailyParams);

  const filePath = dailyProductionPlanConfig.filePath;
  const params = dailyProductionPlanParams;

  const xmlData = await getXmlFileDataFromBlobStorage(filePath, operationName, uniqueTransactionId);
  const dailyProductionPlanJsonData = await parseXmlData(xmlData);

  const writeResponse = await writeUpdatedXmlData(
    dailyProductionPlanJsonData,
    params,
    operationName,
    packageConfig,
    getFolderInfo,
    uniqueTransactionId,
  );

  logger.logInfo({
    correlationId: uniqueTransactionId,
    operationName,
    message: `${MESSAGES.DMF_CLIENT.XML_DATA_WRITE_SUCCESS}`,
    response: writeResponse,
    methodInfo: 'updateDailyProductionPlanTransformer > dailyProductionPlanUpdateXmlData',
  });
}

async function writeUpdatedXmlData(
  jsonData,
  dailyProductionPlanParams,
  operationName,
  packageConfig,
  getFolderInfo,
  uniqueTransactionId,
) {
  const dailyProductionPlanEntities = jsonData.Document.CST_DAILYPRODUCTIONPULLUPDATEENTITY;
  const updatedXmlData = await buildXmlData(
    dailyProductionPlanEntities,
    dailyProductionPlanParams,
    jsonData,
  );

  logger.logDebug({
    correlationId: uniqueTransactionId,
    operationName,
    response: updatedXmlData,
    methodInfo: 'updateDailyProductionPlanTransformer > writeUpdatedXmlData',
  });

  return updateXmlPackageFolder(
    packageConfig,
    operationName,
    updatedXmlData,
    getFolderInfo,
    uniqueTransactionId,
  );
}

async function buildXmlDailyProductionList(params) {
  const prodId = params.itemNo;
  const departmentId = userFunctions.getCombinedValue(params.warehouseId, params.departmentId, '-');
  const updatedkey = updateRequestKey(params.itemDetails);
  return [
    {
      INVENTLOCATIONID: departmentId,
      INVENTSITEID: params.warehouseId,
      PRODID: prodId,
      ...updatedkey,
    },
  ];
}

export function updateRequestKey(obj) {
  const updateObj = {};
  for (const key in obj) {
    const newKey = key.toUpperCase();
    updateObj[newKey] = obj[key];
  }
  return updateObj;
}

export default dailyProductionPlanUpdateXmlData;
