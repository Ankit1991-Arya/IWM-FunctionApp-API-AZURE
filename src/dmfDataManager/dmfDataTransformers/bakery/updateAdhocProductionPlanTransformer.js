import {parseXmlData, updateXmlPackageFolder, buildXmlData} from '../../fileOperationMethods.js';
import {getXmlFileDataFromBlobStorage} from '../../blobStorageFileManager.js';
import logger from '../../../utils/logger.js';
import MESSAGES from '../../../constants/messagesConstants.js';
const confirm = MESSAGES.EXECUTION_STATUS.CONFIRM;
/**
 * Creating daily forecast updated data list with the request data,updating into xml file and storing into blob storage.
 * @author B Govinda Narendra <c_bnarendra@costco.com>
 * @param {any} query - react input variables
 * @param {any}   reactPayload,
 - update adhoc production plan params
 * @param {any} operationName -  For logging
 * @param {any} adhocProductionPlanConfig -Config constants
 * @param {any} getFolderInfo - Package template information
 * @returns {Promise<void>} - Represent zip file buffer content.
 */
async function adhocProductionPlanUpdateXmlData(
  query,
  reactPayload,
  operationName,
  adhocProductionPlanConfig,
  getFolderInfo,
  uniqueTransactionId,
) {
  let packageConfig;
  const status = query.itemList[0].approverStatus.toLowerCase();
  if (status === confirm) {
    packageConfig = {
      uniqueFileName: adhocProductionPlanConfig.uniqueFileName,
      xmlFileName: adhocProductionPlanConfig.confirmUpdateAdhocProductionPlanXmlFileName,
      filePath: adhocProductionPlanConfig.confirmUpdateAdhocProductionPlanFilePath,
    };
  } else {
    packageConfig = {
      uniqueFileName: adhocProductionPlanConfig.uniqueFileName,
      xmlFileName: adhocProductionPlanConfig.completeUpdateAdhocProductionPlanXmlFileName,
      filePath: adhocProductionPlanConfig.completeUpdateAdhocProductionPlanFilePath,
    };
  }

  const updateAdhocParams = await buildXmlUpdateAdhocProductionPlan(query, reactPayload);

  const xmlData = await getXmlFileDataFromBlobStorage(
    packageConfig.filePath,
    operationName,
    uniqueTransactionId,
  );

  const jsonData = await parseXmlData(xmlData);

  const writeResponse = await writeUpdatedXmlData(
    jsonData,
    updateAdhocParams,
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
    methodInfo: 'updateAdhocProductionPlanTransformer > adhocProductionPlanUpdateXmlData',
  });
}
/**
 * Write updated data in xml file
 * @author B Govinda Narendra <c_bnarendra@costco.com>
 * @param {any} jsonData - Package entity json data
 * @param {any} updateAdhocParams - Request params
 * @param {any} operationName -For logging
 * @param {any} packageConfig -Package config
 * @param {any} getFolderInfo -Package template information
 * @returns {Promise<boolean>}
 */
async function writeUpdatedXmlData(
  jsonData,
  updateAdhocParams,
  operationName,
  packageConfig,
  getFolderInfo,
  uniqueTransactionId,
) {
  const updateAdhocEntities = jsonData.Document.CST_ADHOCPRODUCTIONENTITY;

  const updatedXmlData = await buildXmlData(updateAdhocEntities, updateAdhocParams, jsonData);

  logger.logDebug({
    correlationId: uniqueTransactionId,
    operationName,
    response: updatedXmlData,
    methodInfo: 'updateAdhocProductionPlanTransformer > writeUpdatedXmlData',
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
 * @param {any} query - Param to extract the approver status
 * @param {any} reactPayload - Request params
 */
async function buildXmlUpdateAdhocProductionPlan(query, reactPayload) {
  const commonAttributes = {
    DATAAREAID: reactPayload.DataAreaId,
    ITEMID: reactPayload.ItemId,
    SITE: reactPayload.Site,
    WAREHOUSE: reactPayload.Warehouse,
    TRANSDATE: reactPayload.TransDate,
    STATUS: query.itemList[0].approverStatus,
  };
  const updateAdhocProductionUpdates = [];
  const status = query.itemList[0].approverStatus.toLowerCase();
  if (status === confirm) {
    updateAdhocProductionUpdates.push({
      ...commonAttributes,
      DNDQTY: reactPayload.DnDQty,
      FGQTY: reactPayload.FGQty,
      PRODUCEDQTY: reactPayload.ProducedQty,
      PROJECTEDQTY: reactPayload.ProjectedQty,
      REASONCODE: reactPayload.ReasonCode,
      WIPQTY: reactPayload.WIPQty,
    });
  } else {
    updateAdhocProductionUpdates.push({
      ...commonAttributes,
    });
  }
  return updateAdhocProductionUpdates;
}
export default adhocProductionPlanUpdateXmlData;
