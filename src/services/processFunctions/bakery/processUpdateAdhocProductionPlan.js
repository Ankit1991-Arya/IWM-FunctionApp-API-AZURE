import {getFolderDetails} from '../../../dmfDataManager/fileOperationMethods.js';
import {copyStaticFilesInDynamicBlobStorage} from '../../../dmfDataManager/blobStorageFileManager.js';
import d365ConfigConstants from '../../../utils/constantsConfig.js';
import processDMFOperations from '../../../dmfDataManager/d365Calls/d365DMFCalls.js';
import path from 'path';
import adhocProductionPlanUpdateXmlData from '../../../dmfDataManager/dmfDataTransformers/bakery/updateAdhocProductionPlanTransformer.js';
import QUEUE_TRIGGER_FUNCTION_NAMES from '../../../constants/azureFunctionConstant.js';
import MESSAGES from '../../../constants/messagesConstants.js';

/**
 *  Bakery process update adhoc production plan Api.
 * @author B Govinda Narendra <c_bnarendra@costco.com>
 * @description Starting point for dmf calls where all dmf operation updates packages,
 * copy files in blob and DMF enpoint calls are performed.
 * @param {any} task - queue message
 * @returns {Promise<{executionId: any;status: string;} | {status: string;error: any;}>}
 */
async function processUpdateAdhocProductionPlan(task) {
  const confirm = MESSAGES.EXECUTION_STATUS.CONFIRM;
  const query = task.inputParams;
  const reactPayload = task.data;
  const accessToken = task.accessToken;
  const operationName =
    task.operationName ?? QUEUE_TRIGGER_FUNCTION_NAMES.BAKERY_UPDATEADHOCPRODUCTION;
  const uniqueTransactionId = task.correlationId;

  const adhocProductionPlanConfig = d365ConfigConstants.updateAdhocProductionPlanBakeryConfig();

  const itemStatus = query.itemList[0].approverStatus;
  const status = itemStatus.toLowerCase();

  const folderPaths = {
    [confirm]: adhocProductionPlanConfig.extractedConfirmAdhocProductionPlanFolderPath,
    [MESSAGES.EXECUTION_STATUS.COMPLETE]:
      adhocProductionPlanConfig.extractedCompleteAdhocProductionPlanFolderPath,
  };

  const fileNames = {
    [confirm]: [adhocProductionPlanConfig.confirmUpdateAdhocProductionPlanXmlFileName],
    [MESSAGES.EXECUTION_STATUS.COMPLETE]: [
      adhocProductionPlanConfig.completeUpdateAdhocProductionPlanXmlFileName,
    ],
  };

  const getFolderInfo = await getFolderDetails(
    adhocProductionPlanConfig.uniqueFileName,
    folderPaths[status],
    query,
  );

  const filePaths = [
    ...getFolderInfo.staticFilePaths,
    ...fileNames[status].map(fileName => path.join(getFolderInfo.sourcePath, fileName)),
  ];

  await copyStaticFilesInDynamicBlobStorage(
    folderPaths[status],
    operationName,
    getFolderInfo,
    uniqueTransactionId,
  );

  await adhocProductionPlanUpdateXmlData(
    query,
    reactPayload,
    operationName,
    adhocProductionPlanConfig,
    getFolderInfo,
    uniqueTransactionId,
  );

  return processDMFOperations(
    operationName,
    accessToken,
    reactPayload.DataAreaId,
    filePaths,
    adhocProductionPlanConfig.uniqueFileName,
    getFolderInfo.destinationZipPath,
    uniqueTransactionId,
  );
}

export default processUpdateAdhocProductionPlan;
