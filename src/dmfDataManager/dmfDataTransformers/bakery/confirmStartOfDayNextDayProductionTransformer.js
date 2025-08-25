import {parseXmlData, updateXmlPackageFolder, buildXmlData} from '../../fileOperationMethods.js';
import {getXmlFileDataFromBlobStorage} from '../../blobStorageFileManager.js';
import logger from '../../../utils/logger.js';
import MESSAGES from '../../../constants/messagesConstants.js';
import userFunctions from '../../../utils/userFunctions.js';
/**
 * Creating daily forecast updated data list with the request data,updating into xml file and storing into blob storage.
 * @author B Govinda Narendra <c_bnarendra@costco.com>
 * @param {any} startOfDayNextDayProductionParams - SOD Next Day Production React input params
 * @param {any} operationName -  For logging
 * @param {any} startOfDayProductionPlanConfig -Config constants
 * @param {any} getFolderInfo - Package template information
 * @returns {Promise<void>} - Represent zip file buffer content.
 */
async function startOfDayNextDayProductionUpdateXmlData(
  startOfDayNextDayProductionParams,
  operationName,
  startOfDayProductionPlanConfig,
  getFolderInfo,
  uniqueTransactionId,
) {
  const packageConfig = {
    uniqueFileName: startOfDayProductionPlanConfig.uniqueFileName,
    xmlFileName: startOfDayProductionPlanConfig.startOfDayNextDayProductionXmlFileName,
    filePath: startOfDayProductionPlanConfig.startOfDayNextDayProductionFilePath,
  };

  const productionPlanParams = await buildXmlProductionPlanList(startOfDayNextDayProductionParams);
  const xmlData = await getXmlFileDataFromBlobStorage(
    packageConfig.filePath,
    operationName,
    uniqueTransactionId,
  );
  const jsonData = await parseXmlData(xmlData);
  const writeResponse = await writeUpdatedXmlData(
    jsonData,
    productionPlanParams,
    operationName,
    packageConfig,
    getFolderInfo,
    uniqueTransactionId,
  );
  logger.logInfo({
    correlationId: uniqueTransactionId,
    operationName,
    message: `${MESSAGES.DMF_CLIENT.XML_DATA_WRITE_SUCCESS} - ${packageConfig.uniqueFileName}`,
    response: writeResponse,
    methodInfo:
      'confirmStartOfDayNextDayProductionTransformer > startOfDayNextDayProductionUpdateXmlData',
  });
}
/**
 * Write updated data in xml file
 * @author B Govinda Narendra <c_bnarendra@costco.com>
 * @param {any} jsonData - Package entity json data
 * @param {any} params - Request params
 * @param {any} operationName -For logging
 * @param {any} packageConfig -Package config
 * @param {any} getFolderInfo -Package template information
 * @param {any} uniqueTransactionId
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
  const nextDayProdEntities = jsonData.Document.CST_ORDERFORNEXTDAYENTITY;
  const updatedXmlData = await buildXmlData(nextDayProdEntities, params, jsonData);
  logger.logDebug({
    correlationId: uniqueTransactionId,
    operationName,
    response: updatedXmlData,
    methodInfo: 'confirmStartOfDayNextDayProductionTransformer > writeUpdatedXmlData',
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
 * @author B Govinda Narendra <c_bnarendra@costco.com>
 * @param {any} startOfDayNextDayProductionParams - Request params
 */
async function buildXmlProductionPlanList(startOfDayNextDayProductionParams) {
  const departmentId = userFunctions.getCombinedValue(
    startOfDayNextDayProductionParams.warehouseId,
    startOfDayNextDayProductionParams.departmentId,
    '-',
  );
  return buildXmlNextDayProdUpdatesList(startOfDayNextDayProductionParams, departmentId);
}
async function buildXmlNextDayProdUpdatesList(confirmStartOfDayParams, departmentId) {
  const confirmStartOfDayUpdates = [];

  for (const item of confirmStartOfDayParams.nextDayProdItemList) {
    confirmStartOfDayUpdates.push({
      ITEMNUMBER: item.itemNo,
      NEED: item.need,
      SITE: confirmStartOfDayParams.warehouseId,
      TRANSDATE: confirmStartOfDayParams.date,
      MINUNITS: item.minUnits,
      WAREHOUSE: departmentId,
      BATCHORDERNO: null,
    });
  }

  return confirmStartOfDayUpdates;
}

export default startOfDayNextDayProductionUpdateXmlData;
