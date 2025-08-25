import {parseXmlData, updateXmlPackageFolder, buildXmlData} from '../../fileOperationMethods.js';
import {getXmlFileDataFromBlobStorage} from '../../blobStorageFileManager.js';
import logger from '../../../utils/logger.js';
import MESSAGES from '../../../constants/messagesConstants.js';
const confirm = MESSAGES.EXECUTION_STATUS.CONFIRM;
const complete = MESSAGES.EXECUTION_STATUS.COMPLETE;
async function dailyProductionPlanUpdateXmlData(
  reactPayload,
  operationName,
  dailyProductionPlanConfig,
  getFolderInfo,
  uniqueTransactionId,
) {
  let packageConfig;

  const status = reactPayload.itemList[0].status.toLowerCase();

  if (status === confirm) {
    packageConfig = {
      uniqueFileName: dailyProductionPlanConfig.uniqueFileName,
      xmlFileName: dailyProductionPlanConfig.confirmUpdateDailyProductionPlanXmlFileName,
      filePath: dailyProductionPlanConfig.confirmUpdateDailyProductionPlanFilePath,
    };
  } else {
    packageConfig = {
      uniqueFileName: dailyProductionPlanConfig.uniqueFileName,
      xmlFileName: dailyProductionPlanConfig.completeUpdateDailyProductionPlanXmlFileName,
      filePath: dailyProductionPlanConfig.completeUpdateDailyProductionPlanFilePath,
    };
  }

  const params = await buildXmlUpdateDailyProductionPlan(reactPayload);

  const xmlData = await getXmlFileDataFromBlobStorage(
    packageConfig.filePath,
    operationName,
    uniqueTransactionId,
  );

  const jsonData = await parseXmlData(xmlData);

  const writeResponse = await writeUpdatedXmlData(
    jsonData,
    params,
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
    methodInfo: 'updateDailyProductionPlanTransformer > dailyProductionPlanUpdateXmlData',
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
  const updateDailyProductionPlanEntities =
    jsonData.Document.CST_DAILYPRODUCTIONQTYUPDATESERVICEDELIENTITY;

  const updatedXmlData = await buildXmlData(updateDailyProductionPlanEntities, params, jsonData);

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
/**
 * Returns a list of daily production plan updates in XML format
 * @author B Govinda Narendra <c_bnarendra@costco.com>
 * @param {any} updateDailyProductionParams - Request params
 */
async function buildXmlUpdateDailyProductionPlan(updateDailyProductionParams) {
  const updateDailyProductionUpdates = [];
  for (const item of updateDailyProductionParams.itemList) {
    const update = {
      ITEMID: item.itemNo,
      INVENTSITEID: updateDailyProductionParams.warehouseId,
      INVENTLOCATIONID: updateDailyProductionParams.departmentId,
      PRODID: item.prodId,
      ACTION: item.status,
    };

    if (item.status.toLowerCase() === confirm) {
      update.INVENTLOCATIONID = `${updateDailyProductionParams.warehouseId}-${updateDailyProductionParams.departmentId}`;
      update.ACTUALQTYPRODUCED = item.actualQty;
    } else if (item.status.toLowerCase() === complete) {
      update.INVENTLOCATIONID = `${updateDailyProductionParams.warehouseId}-${updateDailyProductionParams.departmentId}`;
    }

    updateDailyProductionUpdates.push(update);
  }
  return updateDailyProductionUpdates;
}
export default dailyProductionPlanUpdateXmlData;
