import {getFolderDetails} from '../../../dmfDataManager/fileOperationMethods.js';
import {copyStaticFilesInDynamicBlobStorage} from '../../../dmfDataManager/blobStorageFileManager.js';
import d365ConfigConstants from '../../../utils/constantsConfig.js';
import adhocProductionPlanUpdateXmlData from '../../../dmfDataManager/dmfDataTransformers/serviceDeli/updateAdHocProductionPlanTransformer.js';
import processDMFOperations from '../../../dmfDataManager/d365Calls/d365DMFCalls.js';
import MESSAGES from '../../../constants/messagesConstants.js';
import path from 'path';
import QUEUE_TRIGGER_FUNCTION_NAMES from '../../../constants/azureFunctionConstant.js';

/**
 *  Service Deli process adhoc production plan Api.
 * @author Ankit Kumar <c_akumarm@costco.com>
 * @description Starting point for dmf calls where all dmf operation update trans packages,
 * copy files in blob and DMF enpoint calls are performed.
 * @param {any} task - queue message
 */
async function processAdHocProductionPlan(task) {
  const adhocProductionPlanParams = task.data;

  const accessToken = task.accessToken;

  const operationName =
    task.operationName ?? QUEUE_TRIGGER_FUNCTION_NAMES.SERVICEDELI_ADHOC_PRODUCTION_PLAN;

  const uniqueTransactionId = task.correlationId;

  const adhocProductionPlanConfig = d365ConfigConstants.adhocProductionPlanServiceDeliConfig();

  let filePaths = [];
  let getFolderInfo;

  if (adhocProductionPlanParams.approverStatus === MESSAGES.ADHOC_PRODUCTION_PLAN_ACTION.CONFIRM) {
    getFolderInfo = await getFolderDetails(
      adhocProductionPlanConfig.uniqueFileName,
      adhocProductionPlanConfig.confirmFolderPath,
      adhocProductionPlanParams,
    );

    filePaths = [
      ...getFolderInfo.staticFilePaths,
      `${path.join(getFolderInfo.sourcePath, adhocProductionPlanConfig.xmlFileName)}`,
    ];

    await copyStaticFilesInDynamicBlobStorage(
      adhocProductionPlanConfig.confirmFolderPath,
      operationName,
      getFolderInfo,
      uniqueTransactionId,
    );
  } else {
    getFolderInfo = await getFolderDetails(
      adhocProductionPlanConfig.uniqueFileName,
      adhocProductionPlanConfig.completeFolderPath,
      adhocProductionPlanParams,
    );

    filePaths = [
      ...getFolderInfo.staticFilePaths,
      `${path.join(getFolderInfo.sourcePath, adhocProductionPlanConfig.xmlFileName)}`,
    ];

    await copyStaticFilesInDynamicBlobStorage(
      adhocProductionPlanConfig.completeFolderPath,
      operationName,
      getFolderInfo,
      uniqueTransactionId,
    );
  }

  await adhocProductionPlanUpdateXmlData(
    adhocProductionPlanParams,
    operationName,
    adhocProductionPlanConfig,
    getFolderInfo,
    uniqueTransactionId,
  );

  return processDMFOperations(
    operationName,
    accessToken,
    adhocProductionPlanParams.site,
    filePaths,
    adhocProductionPlanConfig.uniqueFileName,
    getFolderInfo.destinationZipPath,
    uniqueTransactionId,
  );
}

export default processAdHocProductionPlan;
