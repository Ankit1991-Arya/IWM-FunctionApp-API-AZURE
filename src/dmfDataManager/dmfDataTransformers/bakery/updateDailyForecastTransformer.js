import {parseXmlData, updateXmlPackageFolder, buildXmlData} from '../../fileOperationMethods.js';
import {getXmlFileDataFromBlobStorage} from '../../blobStorageFileManager.js';
import logger from '../../../utils/logger.js';
import MESSAGES from '../../../constants/messagesConstants.js';
import userFunctions from '../../../utils/userFunctions.js';

/**
 * Creating daily forecast updated data list with the request data,updating into xml file and storing into blob storage.
 * @author Aman Jain <c_amanjain@costco.com>
 * @param {any} adjustDailyParams - daily forecast params
 * @param {any} operationName -  For logging
 * @param {any} dailyForecastConfig -Config constants
 * @param {any} getFolderInfo - Package template information
 * @param {any} uniqueTransactionId
 * @returns {Promise<void>} - Represent zip file buffer content.
 */
async function dailyForecastUpdateXmlData(
  adjustDailyParams,
  operationName,
  dailyForecastConfig,
  getFolderInfo,
  uniqueTransactionId,
) {
  const packageConfig = {
    isTransCall: false,
    uniqueFileName: dailyForecastConfig.uniqueFileName,
    xmlFileName: dailyForecastConfig.dayOfWeekPercentageXmlFileName,
  };

  const dayOfWeekParams = await buildXmlDayOfWeekList(adjustDailyParams);

  for (const item of Object.keys(dayOfWeekParams)) {
    let filePath;
    const params = dayOfWeekParams[item];

    if (item === dailyForecastConfig.percentageEntity) {
      filePath = dailyForecastConfig.dayOfWeekPercentageFilePath;
    } else {
      filePath = dailyForecastConfig.dayOfWeekTransFilePath;
      packageConfig.isTransCall = true;
      packageConfig.xmlFileName = dailyForecastConfig.dayOfWeekTransXmlFileName;
    }

    const xmlData = await getXmlFileDataFromBlobStorage(
      filePath,
      operationName,
      uniqueTransactionId,
    );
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
      message: `${MESSAGES.DMF_CLIENT.XML_DATA_WRITE_SUCCESS} - ${item}`,
      response: writeResponse,
      methodInfo: 'updateDailyForecastTransformer > dailyForecastUpdateXmlData',
    });
  }
}
/**
 * Write updated data in xml file
 * @author Aman Jain <c_amanjain@costco.com>
 * @param {any} jsonData - Package entity json data
 * @param {any} dayOfWeekParams - Request params
 * @param {any} operationName -For logging
 * @param {any} packageConfig -Package config
 * @param {any} getFolderInfo -Package template information
 * @param {any} uniqueTransactionId
 * @returns {Promise<boolean>}
 */
async function writeUpdatedXmlData(
  jsonData,
  dayOfWeekParams,
  operationName,
  packageConfig,
  getFolderInfo,
  uniqueTransactionId,
) {
  const dayOfWeekEntities =
    packageConfig.isTransCall === true
      ? jsonData.Document.CST_DAYOFWEEKTRANSENTITY
      : jsonData.Document.CST_DAYOFWEEKPERCENTAGEENTITY;

  const updatedXmlData = await buildXmlData(dayOfWeekEntities, dayOfWeekParams, jsonData);

  logger.logDebug({
    correlationId: uniqueTransactionId,
    operationName,
    response: updatedXmlData,
    methodInfo: 'updateDailyForecastTransformer > writeUpdatedXmlData',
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
 * @author Aman Jain <c_amanjain@costco.com>
 * @param {any} adjustDailyParams - Request params
 */
async function buildXmlDayOfWeekList(adjustDailyParams) {
  const departmentId = userFunctions.getCombinedValue(
    adjustDailyParams.warehouseId,
    adjustDailyParams.departmentId,
    '-',
  );

  const dayOfWeekUpdateDataList = {};

  const dayOfWeekPercentageUpdates = await buildXmlDayOfWeekPercentageList(
    adjustDailyParams,
    departmentId,
  );

  dayOfWeekUpdateDataList.CST_DAYOFWEEKPERCENTAGEENTITY = dayOfWeekPercentageUpdates;

  const dayOfWeekTransUpdates = await buildXmlDayOfWeekTransList(adjustDailyParams, departmentId);

  dayOfWeekUpdateDataList.CST_DAYOFWEEKTRANSENTITY = dayOfWeekTransUpdates;

  return dayOfWeekUpdateDataList;
}
/**
 * Returns a list of day of week trans updates
 * @author Aman Jain <c_amanjain@costco.com>
 * @param {any} adjustDailyParams - Request params
 * @param {any} departmentId - Department
 */
async function buildXmlDayOfWeekTransList(adjustDailyParams, departmentId) {
  const dayOfWeekTransUpdates = [];

  for (const item of adjustDailyParams.itemList) {
    dayOfWeekTransUpdates.push({
      ITEMID: item.itemNo,
      SITE: adjustDailyParams.warehouseId,
      WAREHOUSE: departmentId,
      MINUNITS: item.minimumUnits,
      ...weekConversionFreezeValues(item),
    });
  }

  return dayOfWeekTransUpdates;
}
/**
 * Returns a list of day of week trans percentage updates
 * @author Aman Jain <c_amanjain@costco.com>
 * @param {any} adjustDailyParams - Request params
 * @param {any} departmentId - Department
 */
async function buildXmlDayOfWeekPercentageList(adjustDailyParams, departmentId) {
  const dayOfWeekPercentageUpdates = [];

  dayOfWeekPercentageUpdates.push({
    SITE: adjustDailyParams.warehouseId,
    WAREHOUSE: departmentId,
    MONPER: adjustDailyParams.mondayPercentage,
    TUEPER: adjustDailyParams.tuesdayPercentage,
    WEDPER: adjustDailyParams.wednesdayPercentage,
    THUPER: adjustDailyParams.thursdayPercentage,
    FRIPER: adjustDailyParams.fridayPercentage,
    SATPER: adjustDailyParams.saturdayPercentage,
    SUNPER: adjustDailyParams.sundayPercentage,
    ...weekConversionFreezeValues(adjustDailyParams),
  });

  return dayOfWeekPercentageUpdates;
}
/**
 * Convert freeze boolean values to string format
 * @author Aman Jain <c_amanjain@cos tco.com>
 * @param {any} item - adjusted params
 */
function weekConversionFreezeValues(item) {
  return {
    MONFREEZE: userFunctions.transformBooleanToString(item.isMonAdjusted),
    TUEFREEZE: userFunctions.transformBooleanToString(item.isTueAdjusted),
    WEDFREEZE: userFunctions.transformBooleanToString(item.isWedAdjusted),
    THUFREEZE: userFunctions.transformBooleanToString(item.isThuAdjusted),
    FRIFREEZE: userFunctions.transformBooleanToString(item.isFriAdjusted),
    SATFREEZE: userFunctions.transformBooleanToString(item.isSatAdjusted),
    SUNFREEZE: userFunctions.transformBooleanToString(item.isSunAdjusted),
  };
}

export default dailyForecastUpdateXmlData;
