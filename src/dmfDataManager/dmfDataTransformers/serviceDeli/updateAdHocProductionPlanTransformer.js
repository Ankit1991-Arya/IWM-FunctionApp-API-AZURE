import {parseXmlData, updateXmlPackageFolder, buildXmlData} from '../../fileOperationMethods.js';
import {getXmlFileDataFromBlobStorage} from '../../blobStorageFileManager.js';
import logger from '../../../utils/logger.js';
import MESSAGES from '../../../constants/messagesConstants.js';
import userFunctions from '../../../utils/userFunctions.js';

/**
 * Creating update ahdoc production plan data list with the request data,updating into xml file and storing into blob storage.
 * @author Ankit Kumar <c_akumarm@costco.com>
 * @param {any} adhocProductionPlanParams - adhoc production plan params
 * @param {any} operationName -  For logging
 * @param {any} adhocProductionPlanConfig -Config constants
 * @param {any} getFolderInfo - Package template information
 * @param {any} uniqueTransactionId
 * @returns {Promise<void>} - Represent zip file buffer content.
 */
export default async function adhocProductionPlanUpdateXmlData(
  adhocProductionPlanParams,
  operationName,
  adhocProductionPlanConfig,
  getFolderInfo,
  uniqueTransactionId,
) {
  let packageConfig;
  let xmlData;
  if (adhocProductionPlanParams.approverStatus === MESSAGES.ADHOC_PRODUCTION_PLAN_ACTION.CONFIRM) {
    packageConfig = {
      uniqueFileName: adhocProductionPlanConfig.uniqueFileName,
      xmlFileName: adhocProductionPlanConfig.xmlFileName,
      folderPath: adhocProductionPlanConfig.confirmFolderPath,
      filePath: adhocProductionPlanConfig.confirmFilePath,
    };
    xmlData = await getXmlFileDataFromBlobStorage(
      adhocProductionPlanConfig.confirmFilePath,
      operationName,
      uniqueTransactionId,
    );
  } else {
    packageConfig = {
      uniqueFileName: adhocProductionPlanConfig.uniqueFileName,
      xmlFileName: adhocProductionPlanConfig.xmlFileName,
      folderPath: adhocProductionPlanConfig.completeFolderPath,
      filePath: adhocProductionPlanConfig.completeFilePath,
    };
    xmlData = await getXmlFileDataFromBlobStorage(
      adhocProductionPlanConfig.confirmFilePath,
      operationName,
      uniqueTransactionId,
    );
  }

  const adHocProductionPlanList = await buildXmlAdHocProductionPlanList(adhocProductionPlanParams);
  const adHocProductionPlanJsonData = await parseXmlData(xmlData);

  const writeResponse = await writeUpdatedXmlData(
    adHocProductionPlanJsonData,
    adHocProductionPlanList,
    operationName,
    packageConfig,
    getFolderInfo,
    uniqueTransactionId,
  );

  logger.logInfo({
    correlationId: uniqueTransactionId,
    operationName,
    message: `${MESSAGES.DMF_CLIENT.XML_DATA_WRITE_SUCCESS} - ${adhocProductionPlanConfig.transEntity}`,
    response: writeResponse,
    methodInfo: 'updateAdHocProductionPlanTransformer > adhocProductionPlanUpdateXmlData',
  });
}
/**
 * Write updated data in xml file
 * @author Ankit Kumar <c_akumarm@costco.com>
 * @param {any} jsonData - Package entity json data
 * @param {any} adHocProductionPlanList - Request params
 * @param {any} operationName -For logging
 * @param {any} packageConfig -Package config
 * @param {any} getFolderInfo -Package template information
 * @param {any} uniqueTransactionId
 * @returns {Promise<boolean>}
 */
async function writeUpdatedXmlData(
  jsonData,
  adHocProductionPlanList,
  operationName,
  packageConfig,
  getFolderInfo,
  uniqueTransactionId,
) {
  const adHocProductionPlanListEntities = jsonData.Document.CST_ADHOCPRODUCTIONSERVICEDELIENTITY;

  const updatedXmlData = await buildXmlData(
    adHocProductionPlanListEntities,
    adHocProductionPlanList,
    jsonData,
  );

  logger.logDebug({
    correlationId: uniqueTransactionId,
    operationName,
    response: updatedXmlData,
    methodInfo: 'updateAdHocProductionPlanTransformer > writeUpdatedXmlData',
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
 * Returns a list of adhoc production plan updates
 * @author Ankit Kumar <c_akumarm@costco.com>
 * @param {any} adhocProductionPlanParams - Request params
 */

async function buildXmlAdHocProductionPlanList(adhocProductionPlanParams) {
  const departmentId = userFunctions.getCombinedValue(
    adhocProductionPlanParams.warehouseId,
    adhocProductionPlanParams.departmentId,
    '-',
  );

  const adHocProductionList = [];
  if (adhocProductionPlanParams.approverStatus === 'Confirm') {
    for (const i of adhocProductionPlanParams.itemList) {
      const itemNo = i.itemNo;
      const producedQty = i.producedQty;
      adHocProductionList.push({
        DNDQTY: adhocProductionPlanParams.dndQty,
        FGQTY: adhocProductionPlanParams.fgQty,
        ITEMID: itemNo,
        PRODUCEDQTY: producedQty,
        PROJECTEDQTY: adhocProductionPlanParams.projectedQty,
        REASONCODE: adhocProductionPlanParams.reasonCode,
        SITE: adhocProductionPlanParams.warehouseId,
        STATUS: adhocProductionPlanParams.approverStatus,
        TRANSDATE: adhocProductionPlanParams.date.concat('T00:00:00'),
        WAREHOUSE: departmentId,
        WIPQTY: adhocProductionPlanParams.wipQty,
      });
    }
  }
  if (adhocProductionPlanParams.approverStatus === 'Complete') {
    for (const i of adhocProductionPlanParams.itemList) {
      const itemNo = i.itemNo;
      adHocProductionList.push({
        ITEMID: itemNo,
        SITE: adhocProductionPlanParams.warehouseId,
        STATUS: adhocProductionPlanParams.approverStatus,
        TRANSDATE: adhocProductionPlanParams.date.concat('T00:00:00'),
        WAREHOUSE: departmentId,
      });
    }
  }
  return adHocProductionList;
}
