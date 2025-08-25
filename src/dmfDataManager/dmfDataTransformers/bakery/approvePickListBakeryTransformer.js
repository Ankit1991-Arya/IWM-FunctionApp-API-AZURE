import {parseXmlData, updateXmlPackageFolder, buildXmlData} from '../../fileOperationMethods.js';
import {getXmlFileDataFromBlobStorage} from '../../blobStorageFileManager.js';
import logger from '../../../utils/logger.js';
import MESSAGES from '../../../constants/messagesConstants.js';
import userFunctions from '../../../utils/userFunctions.js';

/**
 * Creating daily forecast updated data list with the request data,updating into xml file and storing into blob storage.
 * @author Shishir Katiyar <c_skatiyar@costco.com>
 * @param {any} approvedPickList - approve picklist params
 * @param {any} operationName -  For logging
 * @param {any} approvePickListBakeryConfig -Config constants
 * @param {any} getFolderInfo - Package template information
 * @param {any} uniqueTransactionId
 * @returns {Promise<void>} - Represent zip file buffer content.
 */
async function approvePickListBakeryUpdateXmlData(
  approvedPickList,
  operationName,
  approvePickListBakeryConfig,
  getFolderInfo,
  uniqueTransactionId,
) {
  const packageConfig = {
    uniqueFileName: approvePickListBakeryConfig.uniqueFileName,
    xmlFileName: approvePickListBakeryConfig.xmlFileName,
    folderPath: approvePickListBakeryConfig.extractedFolderPath,
    filePath: approvePickListBakeryConfig.filePath,
  };
  const params = await buildApprovePickList(approvedPickList);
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
    message: `${MESSAGES.DMF_CLIENT.XML_DATA_WRITE_SUCCESS} - ${approvePickListBakeryConfig.entity}`,
    response: writeResponse,
    methodInfo: 'approvePickListBakeryTransformer > approvePickListBakeryUpdateXmlData',
  });
}

/**
 * Write updated data in xml file
 * @author Shishir Katiyar <c_skatiyar@costco.com>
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
  const appprovePickListEntity = jsonData.Document.CST_CONSOLIDATEDPICKLISTENTITY;

  const updatedXmlData = await buildXmlData(appprovePickListEntity, params, jsonData);

  logger.logDebug({
    correlationId: uniqueTransactionId,
    operationName,
    response: updatedXmlData,
    methodInfo: 'approvePickListBakeryTransformer > writeUpdatedXmlData',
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
 * Returns a list of ad-hoc items to be submmited for approval with all details
 * @author Shishir Katiyar <c_skatiyar@costco.com>
 * @param {any} approvedPickList - Request params
 */
async function buildApprovePickList(approvedPickList) {
  const updates = [];
  const departmentId = userFunctions.getCombinedValue(
    approvedPickList.warehouseId,
    approvedPickList.departmentId,
    '-',
  );

  const approvedDate = userFunctions.getCurrentDate();
  const approvedDay = userFunctions.extractDayFromDate(approvedPickList.approvedDate);
  for (const item of approvedPickList.itemList) {
    updates.push({
      ADHOCAPPROVALSTATUS: MESSAGES.APPROVE_PICK_LIST_BAKERY.APPROVED,
      ADHOCAPPROVEDDATE: approvedDate,
      ADHOCAPPROVERID: approvedPickList.approverId,
      ADHOCCREATEDATE: item.AdhocCreatedDate,
      ADHOCUSERID: item.AdhocAddedUser,
      DAY: approvedDay,
      ISADHOCRECORD: MESSAGES.APPROVE_PICK_LIST_BAKERY.IS_ADHOC_RECORD_YES,
      PICKEDQTY: item.pickedQty,
      RMITEMID: item.itemNo,
      SITE: approvedPickList.warehouseId,
      TRANSDATE: approvedDate,
      WAREHOUSE: departmentId,
    });
  }
  return updates;
}

export default approvePickListBakeryUpdateXmlData;
