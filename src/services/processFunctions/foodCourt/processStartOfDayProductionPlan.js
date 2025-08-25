import d365ConfigConstants from '../../../utils/constantsConfig.js';
import startOfDayProductionPlanUpdateXmlData from '../../../dmfDataManager/dmfDataTransformers/foodCourt/updateStartOfDayProductionPlanTransformer.js';
import processDMFOperations from '../../../dmfDataManager/d365Calls/d365DMFCalls.js';
import {getFolderDetails} from '../../../dmfDataManager/fileOperationMethods.js';
import {copyStaticFilesInDynamicBlobStorage} from '../../../dmfDataManager/blobStorageFileManager.js';
import path from 'path';
import QUEUE_TRIGGER_FUNCTION_NAMES from '../../../constants/azureFunctionConstant.js';

/**
 *  Food Court process start of day production plan Api (save day plan).
 * @author Aman Bhardwaj <c_amanbhardwaj@costco.com>
 * @description Starting point for dmf calls where all dmf operation update trans and percentage packages,
 * copy files in blob and DMF enpoint calls are performed.
 * @param {any} task - queue message
 * @returns {Promise<{executionId: any;status: string;} | {status: string;error: any;}>}
 */

async function processStartOfDayProductionPlan(task) {
  const adjustDailyParams = task.data;

  const accessToken = task.accessToken;

  const operationName =
    task.operationName ?? QUEUE_TRIGGER_FUNCTION_NAMES.FOOD_COURT_START_OF_DAY_PRODUCTION_PLAN;

  const uniqueTransactionId = task.correlationId;

  const startOfDayProductionPlanConfig =
    d365ConfigConstants.startOfDayProductionPlanFoodCourtConfig();

  const getFolderInfo = await getFolderDetails(
    startOfDayProductionPlanConfig.uniqueFileName,
    startOfDayProductionPlanConfig.rootFolderPath,
    adjustDailyParams,
  );

  const filePaths = [
    ...getFolderInfo.staticFilePaths,
    `${path.join(getFolderInfo.sourcePath, startOfDayProductionPlanConfig.totalsXmlFileName)}`,
    `${path.join(getFolderInfo.sourcePath, startOfDayProductionPlanConfig.ovenbeltsizeXmlFileName)}`,
    `${path.join(getFolderInfo.sourcePath, startOfDayProductionPlanConfig.transItemlistXmlFileName)}`,
  ];

  await copyStaticFilesInDynamicBlobStorage(
    startOfDayProductionPlanConfig.rootFolderPath,
    operationName,
    getFolderInfo,
    uniqueTransactionId,
  );

  await startOfDayProductionPlanUpdateXmlData(
    adjustDailyParams,
    operationName,
    startOfDayProductionPlanConfig,
    getFolderInfo,
    uniqueTransactionId,
  );

  return processDMFOperations(
    operationName,
    accessToken,
    adjustDailyParams.site,
    filePaths,
    startOfDayProductionPlanConfig.uniqueFileName,
    getFolderInfo.destinationZipPath,
    uniqueTransactionId,
  );
}

export default processStartOfDayProductionPlan;
