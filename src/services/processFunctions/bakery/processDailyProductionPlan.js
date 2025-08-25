import d365ConfigConstants from '../../../utils/constantsConfig.js';
import dailyProductionPlanUpdateXmlData from '../../../dmfDataManager/dmfDataTransformers/bakery/updateDailyProductionPlanTransformer.js';
import processDMFOperations from '../../../dmfDataManager/d365Calls/d365DMFCalls.js';
import {getFolderDetails} from '../../../dmfDataManager/fileOperationMethods.js';
import {copyStaticFilesInDynamicBlobStorage} from '../../../dmfDataManager/blobStorageFileManager.js';
import path from 'path';
import QUEUE_TRIGGER_FUNCTION_NAMES from '../../../constants/azureFunctionConstant.js';

/**
 *  Bakery process daily production plan Api.
 * @author Aman Bhardwaj <c_amanbhardwaj@costco.com>
 * @description Starting point for dmf calls where all dmf operation update trans and percentage packages,
 * @param {any} task - queue message
 * @returns {Promise<{executionId: any;status: string;} | {status: string;error: any;}>}
 */

async function processDailyProductionPlan(task) {
  const adjustDailyParams = task.data;

  const accessToken = task.accessToken;

  const operationName =
    task.operationName ?? QUEUE_TRIGGER_FUNCTION_NAMES.BAKERY_DAILY_PRODUCTION_PLAN;

  const uniqueTransactionId = task.correlationId;

  const dailyProductionPlanConfig = d365ConfigConstants.dailyProductionPlanBakeryConfig();

  const getFolderInfo = await getFolderDetails(
    dailyProductionPlanConfig.uniqueFileName,
    dailyProductionPlanConfig.rootFolderPath,
    adjustDailyParams,
  );

  const filePaths = [
    ...getFolderInfo.staticFilePaths,
    `${path.join(getFolderInfo.sourcePath, dailyProductionPlanConfig.xmlFileName)}`,
  ];

  await copyStaticFilesInDynamicBlobStorage(
    dailyProductionPlanConfig.rootFolderPath,
    operationName,
    getFolderInfo,
    uniqueTransactionId,
  );

  await dailyProductionPlanUpdateXmlData(
    adjustDailyParams,
    operationName,
    dailyProductionPlanConfig,
    getFolderInfo,
    uniqueTransactionId,
  );

  return processDMFOperations(
    operationName,
    accessToken,
    adjustDailyParams.site,
    filePaths,
    dailyProductionPlanConfig.uniqueFileName,
    getFolderInfo.destinationZipPath,
    uniqueTransactionId,
  );
}

export default processDailyProductionPlan;
