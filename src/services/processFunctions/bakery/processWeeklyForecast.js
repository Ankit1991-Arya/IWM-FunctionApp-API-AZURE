import {getFolderDetails} from '../../../dmfDataManager/fileOperationMethods.js';
import {copyStaticFilesInDynamicBlobStorage} from '../../../dmfDataManager/blobStorageFileManager.js';
import d365ConfigConstants from '../../../utils/constantsConfig.js';
import weeklyForecastUpdateXmlData from '../../../dmfDataManager/dmfDataTransformers/bakery/updateWeeklyForecastTransformer.js';
import processDMFOperations from '../../../dmfDataManager/d365Calls/d365DMFCalls.js';
import path from 'path';
import QUEUE_TRIGGER_FUNCTION_NAMES from '../../../constants/azureFunctionConstant.js';

/**
 *  Bakery process weekly forecast Api.
 * @author Ankit Kumar <c_akumarm@costco.com>
 * @description Starting point for dmf calls where all dmf related activity like update trans packages, copy packages files in blob storage and DMF enpoint calls are performed.
 * @param {any} task - queue message
 * @returns {Promise<{executionId: any;status: string;} | {status: string;error: any;}>}
 */

async function processWeeklyForecastBakery(task) {
  const weeklyForecastingParams = task.data;

  const accessToken = task.accessToken;

  const uniqueTransactionId = task.correlationId;

  const operationName = task.operationName ?? QUEUE_TRIGGER_FUNCTION_NAMES.BAKERY_WEEKLY_FORECAST;

  const weeklyForecastConfig = d365ConfigConstants.weeklyForecastBakeryConfig();

  const getFolderInfo = await getFolderDetails(
    weeklyForecastConfig.weeklyForecastingUniqueFileName,
    weeklyForecastConfig.weeklyForecastingRootPath,
    weeklyForecastingParams,
  );

  const filePaths = [
    ...getFolderInfo.staticFilePaths,
    `${path.join(getFolderInfo.sourcePath, weeklyForecastConfig.weeklyForecastingXmlFileName)}`,
  ];

  await copyStaticFilesInDynamicBlobStorage(
    weeklyForecastConfig.weeklyForecastingRootPath,
    operationName,
    getFolderInfo,
    uniqueTransactionId,
  );

  await weeklyForecastUpdateXmlData(
    weeklyForecastingParams,
    operationName,
    weeklyForecastConfig,
    getFolderInfo,
    uniqueTransactionId,
  );

  return processDMFOperations(
    operationName,
    accessToken,
    weeklyForecastingParams.site,
    filePaths,
    weeklyForecastConfig.weeklyForecastingUniqueFileName,
    getFolderInfo.destinationZipPath,
    uniqueTransactionId,
  );
}

export default processWeeklyForecastBakery;
