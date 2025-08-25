import {getFolderDetails} from '../../../dmfDataManager/fileOperationMethods.js';
import {copyStaticFilesInDynamicBlobStorage} from '../../../dmfDataManager/blobStorageFileManager.js';
import d365ConfigConstants from '../../../utils/constantsConfig.js';
import dailyProductionPlanUpdateXmlData from '../../../dmfDataManager/dmfDataTransformers/serviceDeli/updateDailyProductionPlanTransformer.js';
import processDMFOperations from '../../../dmfDataManager/d365Calls/d365DMFCalls.js';
import path from 'path';
import QUEUE_TRIGGER_FUNCTION_NAMES from '../../../constants/azureFunctionConstant.js';
import MESSAGES from '../../../constants/messagesConstants.js';
const confirm = MESSAGES.EXECUTION_STATUS.CONFIRM;
/**
 *  Service Deli Process Daily Production Plan Api.
 * @author B Govinda Narendra <c_bnarendra@costco.com>
 * @description Starting point for dmf calls,
 * @param {any} task - queue message
 * @returns {Promise<{executionId: any;status: string;} | {status: string;error: any;}>}
 */
async function processDailyProductionPlan(task) {
  const operationName =
    task.operationName ?? QUEUE_TRIGGER_FUNCTION_NAMES.SERVICEDELI_DAILY_PRODUCTION_PLAN;

  const reactPayload = task.data;

  const accessToken = task.accessToken;

  const uniqueTransactionId = task.correlationId;

  let getFolderInfo;

  const dailyProductionPlanConfig = d365ConfigConstants.dailyProductionPlanServiceDeliConfig();

  const itemStatus = reactPayload.itemList[0].status;

  const status = itemStatus.toLowerCase();

  if (status === confirm) {
    getFolderInfo = await getFolderDetails(
      dailyProductionPlanConfig.uniqueFileName,
      dailyProductionPlanConfig.extractedConfirmDailyProductionPlanFolderPath,
      reactPayload,
    );
  } else {
    getFolderInfo = await getFolderDetails(
      dailyProductionPlanConfig.uniqueFileName,
      dailyProductionPlanConfig.extractedCompleteDailyProductionPlanFolderPath,
      reactPayload,
    );
  }

  const filePaths = [
    ...getFolderInfo.staticFilePaths,
    `${path.join(getFolderInfo.sourcePath, dailyProductionPlanConfig.confirmUpdateDailyProductionPlanXmlFileName)}`,
    `${path.join(getFolderInfo.sourcePath, dailyProductionPlanConfig.completeUpdateDailyProductionPlanXmlFileName)}`,
  ];

  if (status === confirm) {
    await copyStaticFilesInDynamicBlobStorage(
      dailyProductionPlanConfig.extractedConfirmDailyProductionPlanFolderPath,
      operationName,
      getFolderInfo,
      uniqueTransactionId,
    );
  } else {
    await copyStaticFilesInDynamicBlobStorage(
      dailyProductionPlanConfig.extractedCompleteDailyProductionPlanFolderPath,
      operationName,
      getFolderInfo,
      uniqueTransactionId,
    );
  }

  await dailyProductionPlanUpdateXmlData(
    reactPayload,
    operationName,
    dailyProductionPlanConfig,
    getFolderInfo,
    uniqueTransactionId,
  );

  return processDMFOperations(
    operationName,
    accessToken,
    reactPayload.site,
    filePaths,
    dailyProductionPlanConfig.uniqueFileName,
    getFolderInfo.destinationZipPath,
    uniqueTransactionId,
  );
}
export default processDailyProductionPlan;
