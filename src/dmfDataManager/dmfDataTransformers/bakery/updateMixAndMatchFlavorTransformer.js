import {parseXmlData, updateXmlPackageFolder, buildXmlData} from '../../fileOperationMethods.js';
import {getXmlFileDataFromBlobStorage} from '../../blobStorageFileManager.js';
import logger from '../../../utils/logger.js';
import MESSAGES from '../../../constants/messagesConstants.js';
import userFunctions from '../../../utils/userFunctions.js';
import D365_CONFIG from '../../../constants/d365ConnectConstants.js';

/**
 * Creating mix and match flavor updated data list with the request data,updating into xml file and storing into blob storage.
 * @author Fathima S <c_amanjain@costco.com>
 * @param {any} mixAndMatchParams - mix and match params
 * @param {any} operationName -  For logging
 * @param {any} mixAndMatchFlavorConfig -Config constants
 * @param {any} getFolderInfo - Package template information
 * @param {any} uniqueTransactionId
 * @returns {Promise<void>} - Represent zip file buffer content.
 */

export default async function mixAndMatchFlavorUpdateXmlData(
  mixAndMatchParams,
  operationName,
  mixAndMatchFlavorConfig,
  getFolderInfo,
  uniqueTransactionId,
) {
  const packageConfig = {
    uniqueFileName: mixAndMatchFlavorConfig.uniqueFileName,
    xmlFileName: mixAndMatchFlavorConfig.mixAndMatchFlavorXmlFileName,
    folderPath: mixAndMatchFlavorConfig.mixAndMatchFlavorFolderPath,
    filePath: mixAndMatchFlavorConfig.mixAndMatchFlavorFilePath,
  };

  const mixAndMatchFlavorList = await buildXmlMixAndMatchFlavorList(mixAndMatchParams);
  const xmlData = await getXmlFileDataFromBlobStorage(
    mixAndMatchFlavorConfig.mixAndMatchFlavorFilePath,
    operationName,
    uniqueTransactionId,
  );

  const mixAndMatchFlavorJsonData = await parseXmlData(xmlData);

  const writeResponse = await writeUpdatedXmlData(
    mixAndMatchFlavorJsonData,
    mixAndMatchFlavorList,
    operationName,
    packageConfig,
    getFolderInfo,
    uniqueTransactionId,
  );

  logger.logInfo({
    correlationId: uniqueTransactionId,
    operationName,
    message: `${MESSAGES.DMF_CLIENT.XML_DATA_WRITE_SUCCESS} - ${mixAndMatchFlavorList}`,
    response: writeResponse,
    methodInfo: 'updateMixAndMatchFlavorTransformer > mixAndMatchFlavorUpdateXmlData',
  });
}
/**
 * Write updated data in xml file
 * @author Fathima S <c_fs@costco.com>
 * @param {any} jsonData - Package entity json data
 * @param {any} mixAndMatchFlavorList - Request params
 * @param {any} operationName -For logging
 * @param {any} packageConfig -Package config
 * @param {any} getFolderInfo -Package template information
 * @param {any} uniqueTransactionId
 * @returns {Promise<boolean>}
 */
async function writeUpdatedXmlData(
  jsonData,
  mixAndMatchFlavorList,
  operationName,
  packageConfig,
  getFolderInfo,
  uniqueTransactionId,
) {
  const mixAndMatchEntities = jsonData.Document.CST_MIXANDMATCHITEMSENTITY;

  const updatedXmlData = await buildXmlData(mixAndMatchEntities, mixAndMatchFlavorList, jsonData);

  logger.logDebug({
    correlationId: uniqueTransactionId,
    operationName,
    response: updatedXmlData,
    methodInfo: 'updateMixAndMatchFlavorTransformer > writeUpdatedXmlData',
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
 * Returns a list of mixAndMatchFlavorList
 * @author Fathima S <c_fs@costco.com>
 * @param {any} mixAndMatchParams - Request params
 */
async function buildXmlMixAndMatchFlavorList(mixAndMatchParams) {
  const updates = [];
  const departmentId = userFunctions.getCombinedValue(
    mixAndMatchParams.warehouseId,
    mixAndMatchParams.departmentId,
    '-',
  );
  for (const item of mixAndMatchParams.itemList) {
    for (const flavor of item.flavorList) {
      updates.push({
        FLAVORPER: flavor.flavorPer,
        FLAVORITEMID: flavor.flavorItemID,
        ITEMID: item.itemId,
        SITE: mixAndMatchParams.warehouseId,
        TRANSDATE: mixAndMatchParams.date.concat(D365_CONFIG.D365_TIMEZONE),
        LINENUM: flavor.lineItemId.concat(D365_CONFIG.LINE_NUMBER_SUFFIX),
        WAREHOUSE: departmentId,
      });
    }
  }
  return updates;
}
