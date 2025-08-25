import {parseXmlData, updateXmlPackageFolder, buildXmlData} from '../../fileOperationMethods.js';
import {getXmlFileDataFromBlobStorage} from '../../blobStorageFileManager.js';
import logger from '../../../utils/logger.js';
import MESSAGES from '../../../constants/messagesConstants.js';
import userFunctions from '../../../utils/userFunctions.js';

/**
 * Creating daily next day production updated data list with the request data,updating into xml file and storing into blob storage.
 * @author Ankit Kumar <c_akumarm@costco.com>
 * @param {any} adjustDailyParams - daily next day production params
 * @param {any} operationName -  For logging
 * @param {any} dailyNextDayProductionConfig -Config constants
 * @param {any} getFolderInfo - Package template information
 * @param {any} uniqueTransactionId
 * @returns {Promise<void>} - Represent zip file buffer content.
 */

async function dailyNextDayProductionUpdateXmlData(
  adjustDailyParams,
  operationName,
  dailyNextDayProductionConfig,
  getFolderInfo,
  uniqueTransactionId,
) {
  const packageConfig = {
    uniqueFileName: dailyNextDayProductionConfig.uniqueFileName,
    xmlFileName: dailyNextDayProductionConfig.dailyNextDayProductionPercentageXmlFileName,
    folderPath: dailyNextDayProductionConfig.dailyNextDayProductionFolderPath,
  };
  const xmlData = await getXmlFileDataFromBlobStorage(
    dailyNextDayProductionConfig.dailyNextDayProductionPercentageXmlFileName,
    operationName,
    uniqueTransactionId,
  );
  const dailyNextDayProductionJsonData = await parseXmlData(xmlData);

  const writeResponse = await writeUpdatedXmlData(
    dailyNextDayProductionJsonData,
    adjustDailyParams,
    operationName,
    packageConfig,
    getFolderInfo,
    uniqueTransactionId,
  );

  logger.logInfo({
    correlationId: uniqueTransactionId,
    operationName,
    message: `${MESSAGES.DMF_CLIENT.XML_DATA_WRITE_SUCCESS}-${dailyNextDayProductionConfig.dailyNextDayProductionPercentageEntity}`,
    response: writeResponse,
    methodInfo: 'updateDailyNextDayProductionTransformer> dailyNextDayProductionUpdateXmlData',
  });
}

/**
 * Write updated data in xml file
 * @author Ankit Kumar <c_akumarm@costco.com>
 * @param {any} dailyNextDayProductionJsonData - Package entity json data
 * @param {any} adjustDailyParams - Request params
 * @param {any} operationName -For logging
 * @param {any} dailyNextDayProductionConfig -Package config
 * @param {any} getFolderInfo -Package template information
 * @param {any} uniqueTransactionId
 * @returns {Promise<boolean>}
 */
async function writeUpdatedXmlData(
  dailyNextDayProductionJsonData,
  adjustDailyParams,
  operationName,
  packageConfig,
  getFolderInfo,
  uniqueTransactionId,
) {
  const orderForNextDayEntity = dailyNextDayProductionJsonData.Document.CST_ORDERFORNEXTDAYENTITY;

  const nextDayProductionParamsArray = await buildConfirmDailyNextDayList(adjustDailyParams);

  const updatedXmlData = await buildXmlData(
    orderForNextDayEntity,
    nextDayProductionParamsArray,
    dailyNextDayProductionJsonData,
  );

  logger.logDebug({
    correlationId: uniqueTransactionId,
    operationName,
    response: updatedXmlData,
    methodInfo: 'updateDailyNextDayProductionTransformer > writeUpdatedXmlData',
  });

  return updateXmlPackageFolder(
    packageConfig,
    operationName,
    updatedXmlData,
    getFolderInfo,
    uniqueTransactionId,
  );
}

async function buildConfirmDailyNextDayList(inputParams) {
  const departmentId = userFunctions.getCombinedValue(
    inputParams.warehouseId,
    inputParams.departmentId,
    '-',
  );

  return inputParams.itemList.map(item => ({
    ITEMNUMBER: item.itemNo,
    NEED: item.need,
    SITE: inputParams.warehouseId,
    PRODSTATUS: item.prodStatus,
    TRANSDATE: inputParams.date + 'T00:00:00',
    WAREHOUSE: departmentId,
    BATCHORDERNO: item.batchOrderNo,
  }));
}

export default dailyNextDayProductionUpdateXmlData;
