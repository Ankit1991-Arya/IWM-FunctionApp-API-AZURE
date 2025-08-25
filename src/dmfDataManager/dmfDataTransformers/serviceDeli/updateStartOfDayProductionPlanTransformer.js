import {parseXmlData, updateXmlPackageFolder, buildXmlData} from '../../fileOperationMethods.js';
import {getXmlFileDataFromBlobStorage} from '../../blobStorageFileManager.js';
import logger from '../../../utils/logger.js';
import MESSAGES from '../../../constants/messagesConstants.js';
import userFunctions from '../../../utils/userFunctions.js';

/**
 * Creating start of day production plan (save day plan) updated data list
 * with the request data,updating into xml file and storing into blob storage.
 * @author Aman Bhardwaj <c_amanbhardwaj@costco.com>
 * @param {any} saveDayPlanSODparam - start of day params
 * @param {any} operationName -  For logging
 * @param {any} startOfDayProductionPlanConfig - Config constants
 * @param {any} getFolderInfo - Package template information
 * @param {any} uniqueTransactionId
 * @returns {Promise<void>} - Represent zip file buffer content.
 */

async function startOfDayProductionPlanUpdateXmlData(
  saveDayPlanSODparam,
  operationName,
  startOfDayProductionPlanConfig,
  getFolderInfo,
  uniqueTransactionId,
) {
  const packageConfig = {
    uniqueFileName: startOfDayProductionPlanConfig.uniqueFileName,
    xmlFileName: startOfDayProductionPlanConfig.xmlFileName,
    folderPath: startOfDayProductionPlanConfig.rootFolderPath,
  };

  const startOfDayProductionPlanParams =
    await buildXmlStartOfDayProductionPlanList(saveDayPlanSODparam);

  const filePath = startOfDayProductionPlanConfig.filePath;

  const params = startOfDayProductionPlanParams;

  packageConfig.xmlFileName = startOfDayProductionPlanConfig.xmlFileName;

  const xmlData = await getXmlFileDataFromBlobStorage(filePath, operationName, uniqueTransactionId);
  const dayOfWeekJsonData = await parseXmlData(xmlData);
  const writeResponse = await writeUpdatedXmlData(
    dayOfWeekJsonData,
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
    methodInfo: 'updateStartOfDayProductionPlanTransformer > startOfDayProductionPlanUpdateXmlData',
  });
}

/**
 * Write updated data in xml file
 * @author Aman Bhardwaj <c_amanbhardwaj@costco.com>
 * @param {any} jsonData - Package entity json data
 * @param {any} startOfDayProductionPlanParams - Request params
 * @param {any} operationName -For logging
 * @param {any} packageConfig -Package config
 * @param {any} getFolderInfo -Package template information
 * @param {any} uniqueTransactionId
 * @returns {Promise<boolean>}
 */
async function writeUpdatedXmlData(
  jsonData,
  startOfDayProductionPlanParams,
  operationName,
  packageConfig,
  getFolderInfo,
  uniqueTransactionId,
) {
  const startOfDayProductionPlanEntities = jsonData.Document.CST_STARTOFDAYSERVICEDELIENTITY;

  const updatedXmlData = await buildXmlData(
    startOfDayProductionPlanEntities,
    startOfDayProductionPlanParams,
    jsonData,
  );

  logger.logDebug({
    correlationId: uniqueTransactionId,
    operationName,
    response: updatedXmlData,
    methodInfo: 'updateStartOfDayProductionPlanTransformer > writeUpdatedXmlData',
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
 * Returns a list of day of week updates in XML format
 * @author Aman Bhardwaj <c_amanbhardwaj@costco.com>
 * @param {any} saveDayPlanSODparam - Request params
 */
async function buildXmlStartOfDayProductionPlanList(saveDayPlanSODparam) {
  const departmentId = userFunctions.getCombinedValue(
    saveDayPlanSODparam.warehouseId,
    saveDayPlanSODparam.departmentId,
    '-',
  );
  const saveDayPlanSODTransUpdates = [];
  for (const item of saveDayPlanSODparam.itemList) {
    saveDayPlanSODTransUpdates.push({
      ITEMID: item.itemNo,
      SITE: saveDayPlanSODparam.warehouseId,
      STEP: saveDayPlanSODparam.type,
      TODAYPRODUCTION: item.todayProduction,
      TRANSDATE: saveDayPlanSODparam.date.concat('T00:00:00'),
      WAREHOUSE: departmentId,
      Day: saveDayPlanSODparam.day,
    });
  }
  return saveDayPlanSODTransUpdates;
}

export default startOfDayProductionPlanUpdateXmlData;
