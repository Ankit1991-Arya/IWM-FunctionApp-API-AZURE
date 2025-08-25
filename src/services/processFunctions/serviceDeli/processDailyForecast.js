import {getFolderDetails} from '../../../dmfDataManager/fileOperationMethods.js';
import {copyStaticFilesInDynamicBlobStorage} from '../../../dmfDataManager/blobStorageFileManager.js';
import d365ConfigConstants from '../../../utils/constantsConfig.js';
import dailyForecastUpdateXmlData from '../../../dmfDataManager/dmfDataTransformers/serviceDeli/updateDailyForecastTransformer.js';
import processDMFOperations from '../../../dmfDataManager/d365Calls/d365DMFCalls.js';
import path from 'path';
import QUEUE_TRIGGER_FUNCTION_NAMES from '../../../constants/azureFunctionConstant.js';

/**
 *  Service Deli process daily forecast Api.
 * @author Ankit Kumar <c_akumarm@costco.com>
 * @description Starting point for dmf calls where all dmf operation update trans and percentage packages,
 * copy files in blob and DMF enpoint calls are performed.
 * @param {any} task - queue message
 * @returns {Promise<{executionId: any;status: string;} | {status: string;error: any;}>}
 */
async function processDailyForecast(task) {
  const operationName =
    task.operationName ?? QUEUE_TRIGGER_FUNCTION_NAMES.SERVICEDELI_DAILY_FORECAST;

  const adjustDailyParams = task.data;

  const accessToken = task.accessToken;

  const uniqueTransactionId = task.correlationId;

  const dailyForecastConfig = d365ConfigConstants.dailyForecastServiceDeliConfig();

  const getFolderInfo = await getFolderDetails(
    dailyForecastConfig.uniqueFileName,
    dailyForecastConfig.rootFolderPath,
    adjustDailyParams,
  );

  const filePaths = [
    ...getFolderInfo.staticFilePaths,
    `${path.join(getFolderInfo.sourcePath, dailyForecastConfig.transXmlFileName)}`,
    `${path.join(getFolderInfo.sourcePath, dailyForecastConfig.percentageXmlFileName)}`,
  ];

  await copyStaticFilesInDynamicBlobStorage(
    dailyForecastConfig.rootFolderPath,
    operationName,
    getFolderInfo,
    uniqueTransactionId,
  );

  await dailyForecastUpdateXmlData(
    adjustDailyParams,
    operationName,
    dailyForecastConfig,
    getFolderInfo,
    uniqueTransactionId,
  );

  return processDMFOperations(
    operationName,
    accessToken,
    adjustDailyParams.site,
    filePaths,
    dailyForecastConfig.uniqueFileName,
    getFolderInfo.destinationZipPath,
    uniqueTransactionId,
  );
}

export default processDailyForecast;
