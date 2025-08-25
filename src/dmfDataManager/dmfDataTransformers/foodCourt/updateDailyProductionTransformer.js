import {parseXmlData, updateXmlPackageFolder, buildXmlData} from '../../fileOperationMethods.js';
import {getXmlFileDataFromBlobStorage} from '../../blobStorageFileManager.js';
import logger from '../../../utils/logger.js';
import MESSAGES from '../../../constants/messagesConstants.js';
import userFunctions from '../../../utils/userFunctions.js';

/**
 * Creating daily production updated data list with the request data,updating into xml file and storing into blob storage.
 * @author Fathima S <c_fs@costco.com>
 * @param {any} updateDailyProductionFCParams - daily production params
 * @param {any} operationName -  For logging
 * @param {any} dailyProductionConfig -Config constants
 * @param {any} getFolderInfo - Package template information
 * @param {any} uniqueTransactionId
 * @returns {Promise<void>} - Represent zip file buffer content.
 */
export default async function dailyProductionListUpdateXmlData(
  updateDailyProductionFCParams,
  operationName,
  dailyProductionConfig,
  getFolderInfo,
  uniqueTransactionId,
) {
  let packageConfig;
  let xmlData;
  if (updateDailyProductionFCParams.action === MESSAGES.DAILY_PRODUCTION_ACTION.CONFIRM) {
    packageConfig = {
      uniqueFileName: dailyProductionConfig.uniqueFileName,
      xmlFileName: dailyProductionConfig.xmlFileName,
      folderPath: dailyProductionConfig.confirmFolderPath,
      filePath: dailyProductionConfig.confirmFilePath,
    };
    xmlData = await getXmlFileDataFromBlobStorage(
      dailyProductionConfig.confirmFilePath,
      operationName,
      uniqueTransactionId,
    );
  } else {
    packageConfig = {
      uniqueFileName: dailyProductionConfig.uniqueFileName,
      xmlFileName: dailyProductionConfig.xmlFileName,
      folderPath: dailyProductionConfig.completeFolderPath,
      filePath: dailyProductionConfig.completeFilePath,
    };
    xmlData = await getXmlFileDataFromBlobStorage(
      dailyProductionConfig.confirmFilePath,
      operationName,
      uniqueTransactionId,
    );
  }

  const dailyProductionList = await buildXmlDailyProductionFC(updateDailyProductionFCParams);
  const dailyProductionListJsonData = await parseXmlData(xmlData);

  const writeResponse = await writeUpdatedXmlData(
    dailyProductionListJsonData,
    dailyProductionList,
    operationName,
    packageConfig,
    getFolderInfo,
    uniqueTransactionId,
  );

  logger.logInfo({
    correlationId: uniqueTransactionId,
    operationName,
    message: `${MESSAGES.DMF_CLIENT.XML_DATA_WRITE_SUCCESS} - ${dailyProductionList}`,
    response: writeResponse,
    methodInfo: 'updateDailyProductionTransformer > dailyProductionListUpdateXmlData',
  });
}
/**
 * Write updated data in xml file
 * @author Fathima S <c_fs@costco.com>
 * @param {any} jsonData - Package entity json data
 * @param {any} dailyProductionList - Request params
 * @param {any} operationName -For logging
 * @param {any} packageConfig -Package config
 * @param {any} getFolderInfo -Package template information
 * @param {any} uniqueTransactionId
 * @returns {Promise<boolean>}
 */
async function writeUpdatedXmlData(
  jsonData,
  dailyProductionList,
  operationName,
  packageConfig,
  getFolderInfo,
  uniqueTransactionId,
) {
  const dailyProductionListEntities = jsonData.Document.CST_FCPREPSCREENENTITY;

  const updatedXmlData = await buildXmlData(
    dailyProductionListEntities,
    dailyProductionList,
    jsonData,
  );

  logger.logDebug({
    correlationId: uniqueTransactionId,
    operationName,
    response: updatedXmlData,
    methodInfo: 'updateDailyProductionTransformer > writeUpdatedXmlData',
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
 * Returns a list of daily production updates
 * @author Fathima S <c_fs@costco.com>
 * @param {any} updateDailyProductionFCParams - Request params
 */

async function buildXmlDailyProductionFC(updateDailyProductionFCParams) {
  const updateDailyProductionUpdates = [];
  const typeOfOperation = updateDailyProductionFCParams.typeOfOperation;
  const PULL = userFunctions
    .getPullKey(updateDailyProductionFCParams.typeOfOperation)
    .toUpperCase();

  if (updateDailyProductionFCParams.action === 'Confirm') {
    for (const item of updateDailyProductionFCParams.itemList) {
      updateDailyProductionUpdates.push({
        DAY: updateDailyProductionFCParams.day,
        ITEMID: item.itemNo,
        [`${PULL}`]: item[typeOfOperation],
        [`${PULL}ACTION`]: updateDailyProductionFCParams.action,
        REMARKS: item.itemDescription,
        SITE: updateDailyProductionFCParams.warehouseId,
        TRANSDATE: updateDailyProductionFCParams.date,
        WAREHOUSE: userFunctions.getCombinedValue(
          updateDailyProductionFCParams.warehouseId,
          updateDailyProductionFCParams.departmentId,
          '-',
        ),
      });
    }
  } else {
    for (const item of updateDailyProductionFCParams.itemList) {
      updateDailyProductionUpdates.push({
        DAY: updateDailyProductionFCParams.day,
        ITEMID: item.itemNo,
        [`${PULL}ACTION`]: updateDailyProductionFCParams.action,
        REMARKS: item.itemDescription,
        SITE: updateDailyProductionFCParams.warehouseId,
        TRANSDATE: updateDailyProductionFCParams.date,
        WAREHOUSE: userFunctions.getCombinedValue(
          updateDailyProductionFCParams.warehouseId,
          updateDailyProductionFCParams.departmentId,
          '-',
        ),
      });
    }
  }

  return updateDailyProductionUpdates;
}
