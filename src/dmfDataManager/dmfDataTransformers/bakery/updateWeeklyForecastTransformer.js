import {parseXmlData, buildXmlData, updateXmlPackageFolder} from '../../fileOperationMethods.js';
import {getXmlFileDataFromBlobStorage} from '../../blobStorageFileManager.js';
import logger from '../../../utils/logger.js';
import MESSAGES from '../../../constants/messagesConstants.js';
import userFunctions from '../../../utils/userFunctions.js';

/**
 * Creating weekly forecast updated data list with the request data,updating into xml file and storing into blob storage.
 * @author Ankit Kumar <c_akumarm@costco.com>
 * @param {any} weeklyForecastingParams - weekly forecasting params
 * @param {any} operationName -  For logging
 * @param {any} weeklyForecastingConfig -Config constants
 * @param {any} getFolderInfo - Package template information
 * @param {any} uniqueTransactionId
 * @returns {Promise<void>} - Represent zip file buffer content.
 */

async function weeklyForecastUpdateXmlData(
  weeklyForecastingParams,
  operationName,
  weeklyForecastingConfig,
  getFolderInfo,
  uniqueTransactionId,
) {
  const packageConfig = {
    uniqueFileName: weeklyForecastingConfig.weeklyForecastingUniqueFileName,
    xmlFileName: weeklyForecastingConfig.weeklyForecastingXmlFileName,
    folderPath: weeklyForecastingConfig.weeklyForecastintRootPath,
  };

  const xmlData = await getXmlFileDataFromBlobStorage(
    weeklyForecastingConfig.weeklyForecastingXmlFileName,
    operationName,
    uniqueTransactionId,
  );
  const jsonData = await parseXmlData(xmlData);
  const writeResponse = writeUpdatedXmlData(
    weeklyForecastingParams,
    jsonData,
    operationName,
    packageConfig,
    getFolderInfo,
    uniqueTransactionId,
  );

  logger.logInfo({
    correlationId: uniqueTransactionId,
    operationName,
    message: `${MESSAGES.DMF_CLIENT.XML_DATA_WRITE_SUCCESS}-${weeklyForecastingConfig.weeklyPercentageEntity}`,
    response: writeResponse,
    methodInfo: 'updateWeeklyForecastTransformer > weeklyForecastUpdateXmlData',
  });

  return writeResponse;
}

/**
 * Write updated data in xml file
 * @author Ankit Kumar <c_akumarm@costco.com>
 * @param {any} weeklyForecastingParams - Request params
 * @param {any} jsonData - Package entity json data
 * @param {any} operationName -For logging
 * @param {any} packageConfig -Package config
 * @param {any} getFolderInfo -Package template information
 * @param {any} uniqueTransactionId
 * @returns {Promise<boolean>}
 */
async function writeUpdatedXmlData(
  weeklyForecastingParams,
  jsonData,
  operationName,
  packageConfig,
  getFolderInfo,
  uniqueTransactionId,
) {
  const rollingAvgEntities = jsonData.Document.CST_ROLLINGAVGENTITY;

  const weeklyForecastingParamsArray = await buildItemBasedWeeklyList(weeklyForecastingParams);

  const updatedXmlData = await buildXmlData(
    rollingAvgEntities,
    weeklyForecastingParamsArray,
    jsonData,
  );

  logger.logDebug({
    correlationId: uniqueTransactionId,
    operationName,
    response: updatedXmlData,
    methodInfo: 'updateWeeklyForecastTransformer > writeUpdatedXmlData',
  });

  return updateXmlPackageFolder(
    packageConfig,
    operationName,
    updatedXmlData,
    getFolderInfo,
    uniqueTransactionId,
  );
}

async function buildItemBasedWeeklyList(itemAdjustParam) {
  const departmentId = userFunctions.getCombinedValue(
    itemAdjustParam.warehouseId,
    itemAdjustParam.departmentId,
    '-',
  );

  return itemAdjustParam.selectedItems.map(selectedItem => ({
    PERCENTAGECHANGE: selectedItem.adjustmentPercentage,
    ITEMID: selectedItem.itemNo,
    SITE: itemAdjustParam.warehouseId,
    WAREHOUSE: departmentId,
  }));
}

export default weeklyForecastUpdateXmlData;
