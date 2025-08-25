import {parseXmlData, updateXmlPackageFolder, buildXmlData} from '../../fileOperationMethods.js';
import {getXmlFileDataFromBlobStorage} from '../../blobStorageFileManager.js';
import logger from '../../../utils/logger.js';
import MESSAGES from '../../../constants/messagesConstants.js';
import userFunctions from '../../../utils/userFunctions.js';

/**
 * Creating approve picklist updated data list with the request data,updating into xml file and storing into blob storage.
 * @author Fathima S <c_fs@costco.com>
 * @param {any} approvePickListParam - approve picklist params
 * @param {any} operationName -  For logging
 * @param {any} approvePickListConfig -Config constants
 * @param {any} getFolderInfo - Package template information
 * @param {any} uniqueTransactionId
 * @returns {Promise<void>} - Represent zip file buffer content.
 */
export default async function approvePickListUpdateXmlData(
  approvePickListParam,
  operationName,
  approvePickListConfig,
  getFolderInfo,
  uniqueTransactionId,
) {
  const packageConfig = {
    uniqueFileName: approvePickListConfig.uniqueFileName,
    xmlFileName: approvePickListConfig.approvePickListXmlFileName,
    folderPath: approvePickListConfig.extractedApprovePickListFolderPath,
    filePath: approvePickListConfig.approvePickListFilePath,
  };

  const approvePickList = await buildXmlApprovePickList(approvePickListParam);
  const xmlData = await getXmlFileDataFromBlobStorage(
    approvePickListConfig.approvePickListFilePath,
    operationName,
    uniqueTransactionId,
  );

  const approvePickListJsonData = await parseXmlData(xmlData);

  const writeResponse = await writeUpdatedXmlData(
    approvePickListJsonData,
    approvePickList,
    operationName,
    packageConfig,
    getFolderInfo,
    uniqueTransactionId,
  );

  logger.logInfo({
    correlationId: uniqueTransactionId,
    operationName,
    message: `${MESSAGES.DMF_CLIENT.XML_DATA_WRITE_SUCCESS} - ${approvePickList}`,
    response: writeResponse,
    methodInfo: 'approvePickListTransformer > approvePickListUpdateXmlData',
  });
}
/**
 * Write updated data in xml file
 * @author Fathima S <c_fs@costco.com>
 * @param {any} jsonData - Package entity json data
 * @param {any} approvePickList - Request params
 * @param {any} operationName -For logging
 * @param {any} packageConfig -Package config
 * @param {any} getFolderInfo -Package template information
 * @param {any} uniqueTransactionId
 * @returns {Promise<boolean>}
 */
async function writeUpdatedXmlData(
  jsonData,
  approvePickList,
  operationName,
  packageConfig,
  getFolderInfo,
  uniqueTransactionId,
) {
  const approvePickListEntities = jsonData.Document.CST_FCCONSOLIDATEDPICKLISTENTITY;

  const updatedXmlData = await buildXmlData(approvePickListEntities, approvePickList, jsonData);

  logger.logDebug({
    correlationId: uniqueTransactionId,
    operationName,
    response: updatedXmlData,
    methodInfo: 'approvePickListTransformer > writeUpdatedXmlData',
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
 * Returns a list of approve picklist updates
 * @author Fathima S <c_fs@costco.com>
 * @param {any} approvePickListParam - Request params
 */

async function buildXmlApprovePickList(approvePickListParam) {
  const approvePickListFoodCourtUpdates = [];
  const transDate = userFunctions.getFormattedTransactionDate();
  const day = userFunctions.extractDayFromDate(transDate);
  for (const item of approvePickListParam.itemList) {
    const approvePickList = buildPickList(approvePickListParam, item, day, transDate);
    approvePickListFoodCourtUpdates.push(approvePickList);
  }
  return approvePickListFoodCourtUpdates;
}
/**
 * Build picklist items based on approvePicklist params
 * @author Fathima S <c_fs@costco.com>
 * @param {any} approvePickListParam - picklist params
 * @param {any} item - adjusted params
 * @param {any} day - day
 * @param {any} transDate - date
 */

function buildPickList(approvePickListParam, item, day, transDate) {
  return {
    ADHOCAPPROVALSTATUS: MESSAGES.ALL_ADHOC_PICKLIST_COMMON_STATUS.APPROVED,
    ADHOCAPPROVEDDATE: transDate,
    ADHOCAPPROVERID: approvePickListParam.approverId,
    ADHOCCREATEDATE: transDate,
    ADHOCUSERID: approvePickListParam.approverId,
    BUYMON: day === 'Monday' ? item.buy : 0,
    FCSTMON: day === 'Monday' ? item.fcst : 0,
    BUYTUE: day === 'Tuesday' ? item.buy : 0,
    FCSTTUE: day === 'Tuesday' ? item.fcst : 0,
    BUYWED: day === 'Wednesday' ? item.buy : 0,
    FCSTWED: day === 'Wednesday' ? item.fcst : 0,
    BUYTHU: day === 'Thursday' ? item.buy : 0,
    FCSTTHU: day === 'Thursday' ? item.fcst : 0,
    BUYFRI: day === 'Friday' ? item.buy : 0,
    FCSTFRI: day === 'Friday' ? item.fcst : 0,
    BUYSAT: day === 'Saturday' ? item.buy : 0,
    FCSTSAT: day === 'Saturday' ? item.fcst : 0,
    BUYSUN: day === 'Sunday' ? item.buy : 0,
    FCSTSUN: day === 'Sunday' ? item.fcst : 0,
    ISADHOCRECORD: MESSAGES.ALL_ADHOC_PICKLIST_COMMON_STATUS.YES,
    ITEMID: item?.itemNo,
    SITE: approvePickListParam.warehouseId,
    TRANSDATE: transDate,
    WAREHOUSE: userFunctions.getCombinedValue(
      approvePickListParam.warehouseId,
      approvePickListParam.departmentId,
      '-',
    ),
  };
}
