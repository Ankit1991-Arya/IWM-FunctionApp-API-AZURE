import {parseXmlData, updateXmlPackageFolder, buildXmlData} from '../../fileOperationMethods.js';
import {getXmlFileDataFromBlobStorage} from '../../blobStorageFileManager.js';
import logger from '../../../utils/logger.js';
import MESSAGES from '../../../constants/messagesConstants.js';
import userFunctions from '../../../utils/userFunctions.js';
import {DateTime} from 'luxon';
import config from '../../../config/config.js';
/**
 * This file creates the updated data list for the approve supply picklist with the request data,and updats them into xml file and stores into blob storage.
 * @author B Govinda Narendra <c_bnarendra@costco.com>
 * @param {any} reactParams - approve supply picklist params
 * @param {any} operationName -  For logging
 * @param {any} approveSupplyPickListConfig -Config constants
 * @param {any} getFolderInfo - Package template information
 * @returns {Promise<void>} - Represent zip file buffer content.
 */
async function approveSupplyPickListUpdateXmlData(
  reactParams,
  operationName,
  approveSupplyPickListConfig,
  getFolderInfo,
  uniqueTransactionId,
) {
  const packageConfig = {
    uniqueFileName: approveSupplyPickListConfig.uniqueFileName,
    xmlFileName: approveSupplyPickListConfig.approveSupplyPickListXmlFileName,
    filePath: approveSupplyPickListConfig.approveSupplyPickListFilePath,
  };
  const supplyPickListParams = await buildXmlApprovePickList(reactParams);

  const xmlData = await getXmlFileDataFromBlobStorage(
    packageConfig.filePath,
    operationName,
    uniqueTransactionId,
  );
  const jsonData = await parseXmlData(xmlData);
  const writeResponse = await writeUpdatedXmlData(
    jsonData,
    supplyPickListParams,
    operationName,
    packageConfig,
    getFolderInfo,
    uniqueTransactionId,
  );
  logger.logInfo({
    operationName,
    message: `${MESSAGES.DMF_CLIENT.XML_DATA_WRITE_SUCCESS} - ${packageConfig.uniqueFileName}`,
    response: writeResponse,
    methodInfo: 'approveSupplyPickListTransformer > approveSupplyPickListUpdateXmlData',
  });
}
/**
 * Write updated data in xml file
 * @author B Govinda Narendra <c_bnarendra@costco.com>
 * @param {any} jsonData - Package entity json data
 * @param {any} supplyPickListParams - Request params
 * @param {any} operationName -For logging
 * @param {any} packageConfig -Package config
 * @param {any} getFolderInfo -Package template information
 * @returns {Promise<boolean>}
 */
async function writeUpdatedXmlData(
  jsonData,
  supplyPickListParams,
  operationName,
  packageConfig,
  getFolderInfo,
  uniqueTransactionId,
) {
  const supplyPickListEntites = jsonData.Document.CST_SDCONSOLIDATEDPICKLISTENTITY;
  const updatedXmlData = await buildXmlData(supplyPickListEntites, supplyPickListParams, jsonData);
  logger.logDebug({
    operationName,
    response: updatedXmlData,
    methodInfo: 'approveSupplyPickListTransformer > writeUpdatedXmlData',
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
 * @param {any} params - Request params
 */
async function buildXmlApprovePickList(params) {
  const updates = [];
  const departmentId = userFunctions.getCombinedValue(params.warehouseId, params.departmentId, '-');
  const approvedDate = DateTime.local()
    .setZone(config.TIMEZONE)
    .toFormat('yyyy-MM-dd')
    .concat('T00:00:00'); //2024-02-20T00:00:00

  const approvedDay = userFunctions.extractDayFromDate(params.approvedDate);

  for (const item of params.itemList) {
    updates.push({
      ADHOCAPPROVALSTATUS: 'Approved',
      ADHOCAPPROVEDDATE: approvedDate,
      ADHOCAPPROVERID: params.approverId,
      ADHOCCREATEDATE: item.AdhocCreatedDate,
      ADHOCUSERID: item.AdhocAddedUser,
      DAY: approvedDay,
      ISADHOCRECORD: 'Yes',
      PICKEDQTY: item.pickedQty,
      PLUNO: item.pluNo,
      RMITEMID: item.itemNo,
      SITE: params.warehouseId,
      TRANSDATE: approvedDate,
      WAREHOUSE: departmentId,
    });
  }
  return updates;
}
export default approveSupplyPickListUpdateXmlData;
