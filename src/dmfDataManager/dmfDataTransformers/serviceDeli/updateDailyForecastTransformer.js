import {parseXmlData, updateXmlPackageFolder, buildXmlData} from '../../fileOperationMethods.js';
import {getXmlFileDataFromBlobStorage} from '../../blobStorageFileManager.js';
import logger from '../../../utils/logger.js';
import MESSAGES from '../../../constants/messagesConstants.js';
import userFunctions from '../../../utils/userFunctions.js';

/**
 * Creating daily forecast updated data list with the request data,updating into xml file and storing into blob storage.
 * @author Ankit Kumar <c_akumarm@costco.com>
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
    xmlFileName: dailyForecastConfig.percentageXmlFileName,
  };

  const dailyForecastingXmlData = await buildXMLDailyForecastSDList(adjustDailyParams);

  for (const item of Object.keys(dailyForecastingXmlData)) {
    let filePath;
    const params = dailyForecastingXmlData[item];

    if (item === dailyForecastConfig.percentageEntity) {
      filePath = dailyForecastConfig.percentageFilePath;
    } else {
      filePath = dailyForecastConfig.transFilePath;
      packageConfig.isTransCall = true;
      packageConfig.xmlFileName = dailyForecastConfig.transXmlFileName;
    }

    const xmlData = await getXmlFileDataFromBlobStorage(
      filePath,
      operationName,
      uniqueTransactionId,
    );
    const dailyForecastingJsonData = await parseXmlData(xmlData);
    const writeResponse = await writeUpdatedXmlData(
      dailyForecastingJsonData,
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
 * @author Ankit Kumar <c_akumarm@costco.com>
 * @param {any} dailyForecastingJsonData - Package entity json data
 * @param {any} dailyForecastingXmlData - Request params
 * @param {any} operationName -For logging
 * @param {any} packageConfig -Package config
 * @param {any} getFolderInfo -Package template information
 * @param {any} uniqueTransactionId
 * @returns {Promise<boolean>}
 */
async function writeUpdatedXmlData(
  dailyForecastingJsonData,
  dailyForecastingXmlData,
  operationName,
  packageConfig,
  getFolderInfo,
  uniqueTransactionId,
) {
  const packageEntities =
    packageConfig.isTransCall === true
      ? dailyForecastingJsonData.Document.CST_DAILYFORECASTTRANSENTITY
      : dailyForecastingJsonData.Document.CST_DAILYFORECASTPERCENTAGEENTITY;

  const updatedXmlData = await buildXmlData(
    packageEntities,
    dailyForecastingXmlData,
    dailyForecastingJsonData,
  );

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
 * Returns a list of data in array format
 * @author Ankit Kumar <c_akumarm@costco.com>
 * @param {any} adjustDailyServiceDeliParams - Request params
 */
async function buildXMLDailyForecastSDList(adjustDailyServiceDeliParams) {
  const dailyForecastingUpdateDataList = {};

  const departmentId = userFunctions.getCombinedValue(
    adjustDailyServiceDeliParams.warehouseId,
    adjustDailyServiceDeliParams.departmentId,
    '-',
  );

  const dailyForecastingPercentageUpdates = await buildCPDailyForecastSDList(
    adjustDailyServiceDeliParams,
    departmentId,
  );
  dailyForecastingUpdateDataList.CST_DAILYFORECASTPERCENTAGEENTITY =
    dailyForecastingPercentageUpdates;

  const dailyForecastingTransUpdates = await buildCTDailyForecastSDList(
    adjustDailyServiceDeliParams,
    departmentId,
  );
  dailyForecastingUpdateDataList.CST_DAILYFORECASTTRANSENTITY = dailyForecastingTransUpdates;

  return dailyForecastingUpdateDataList;
}

/**
 * Returns a list of percentage updates in XML format
 * @author Ankit Kumar <c_akumarm@costco.com>
 * @param {any} adjustDailyServiceDeliParams - Request params
 */
async function buildCPDailyForecastSDList(adjustDailyServiceDeliParams, departmentId) {
  const freezeFlagValueNo = 'No';
  const percentageDailyForcastingUpdates = [];
  percentageDailyForcastingUpdates.push({
    SITE: adjustDailyServiceDeliParams.warehouseId,
    WAREHOUSE: departmentId,
    FRIFREEZE: freezeFlagValueNo,
    MONFREEZE: freezeFlagValueNo,
    SATFREEZE: freezeFlagValueNo,
    SUNFREEZE: freezeFlagValueNo,
    THUFREEZE: freezeFlagValueNo,
    TUEFREEZE: freezeFlagValueNo,
    WEDFREEZE: freezeFlagValueNo,
    MONPER: adjustDailyServiceDeliParams.mondayPercentage,
    TUEPER: adjustDailyServiceDeliParams.tuesdayPercentage,
    WEDPER: adjustDailyServiceDeliParams.wednesdayPercentage,
    THUPER: adjustDailyServiceDeliParams.thursdayPercentage,
    FRIPER: adjustDailyServiceDeliParams.fridayPercentage,
    SATPER: adjustDailyServiceDeliParams.saturdayPercentage,
    SUNPER: adjustDailyServiceDeliParams.sundayPercentage,
    MASTERPERINCDECPLAN: adjustDailyServiceDeliParams.masterPercentage,
  });
  return percentageDailyForcastingUpdates;
}

/**
 * Returns a list of trans in XML format
 * @author Ankit Kumar <c_akumarm@costco.com>
 * @param {any} adjustDailyServiceDeliParams - Request params
 */
async function buildCTDailyForecastSDList(adjustDailyServiceDeliParams, departmentId) {
  const transDailyForcastingUpdates = [];
  for (const item of adjustDailyServiceDeliParams.itemList) {
    transDailyForcastingUpdates.push({
      ITEMID: item.itemNo,
      SITE: adjustDailyServiceDeliParams.warehouseId,
      WAREHOUSE: departmentId,
      PERCENTAGEINC: item.incPercentage,
      FRIFREEZE: userFunctions.transformBooleanToString(item.fridayAdjustment),
      MONFREEZE: userFunctions.transformBooleanToString(item.mondayAdjustment),
      SATFREEZE: userFunctions.transformBooleanToString(item.saturdayAdjustment),
      SUNFREEZE: userFunctions.transformBooleanToString(item.sundayAdjustment),
      THUFREEZE: userFunctions.transformBooleanToString(item.thursdayAdjustment),
      TUEFREEZE: userFunctions.transformBooleanToString(item.tuesdayAdjustment),
      WEDFREEZE: userFunctions.transformBooleanToString(item.wednesdayAdjustment),
      MONLBSPLAN: item.mondayLbsPlan,
      TUELBSPLAN: item.tuesdayLbsPlan,
      WEDLBSPLAN: item.wednesdayLbsPlan,
      THULBSPLAN: item.thursdayLbsPlan,
      FRILBSPLAN: item.fridayLbsPlan,
      SATLBSPLAN: item.saturdayLbsPlan,
      SUNLBSPLAN: item.sundayLbsPlan,
    });
  }
  return transDailyForcastingUpdates;
}

export default dailyForecastUpdateXmlData;
