import {getFolderDetails} from '../../../dmfDataManager/fileOperationMethods.js';
import {copyStaticFilesInDynamicBlobStorage} from '../../../dmfDataManager/blobStorageFileManager.js';
import d365ConfigConstants from '../../../utils/constantsConfig.js';
import dailyForecastUpdateXmlData from '../../../dmfDataManager/dmfDataTransformers/foodCourt/updateDailyForecastTransformer.js';
import processDMFOperations from '../../../dmfDataManager/d365Calls/d365DMFCalls.js';
import path from 'path';
import QUEUE_TRIGGER_FUNCTION_NAMES from '../../../constants/azureFunctionConstant.js';

/**
 *  Food Court process daily forecast Api.
 * @author Ankit Kumar <c_akumarm@costco.com>
 * @description Starting point for dmf calls where all dmf operation update trans and percentage packages,
 * copy files in blob and DMF enpoint calls are performed.
 * @param {any} task - queue message
 */

async function processDailyForecast(task) {
  const dailyForecastingParams = task.data;

  const accessToken = task.accessToken;

  const operationName = task.operationName ?? QUEUE_TRIGGER_FUNCTION_NAMES.FOODCOURT_DAILY_FORECAST;

  const uniqueTransactionId = task.correlationId;

  const dailyForecastConfig = d365ConfigConstants.dailyForecastFoodCourtConfig();

  const getFolderInfo = await getFolderDetails(
    dailyForecastConfig.uniqueFileName,
    dailyForecastConfig.dailyForecastRootFolderPath,
    dailyForecastingParams,
  );

  const filePaths = [
    ...getFolderInfo.staticFilePaths,
    `${path.join(getFolderInfo.sourcePath, dailyForecastConfig.dailyForecastTotalXmlFileName)}`,
    `${path.join(getFolderInfo.sourcePath, dailyForecastConfig.dailyForecastOvenBeltSizeXmlFileName)}`,
    `${path.join(getFolderInfo.sourcePath, dailyForecastConfig.dailyForecastTransXmlFileName)}`,
  ];

  await copyStaticFilesInDynamicBlobStorage(
    dailyForecastConfig.dailyForecastRootFolderPath,
    operationName,
    getFolderInfo,
    uniqueTransactionId,
  );

  await dailyForecastUpdateXmlData(
    dailyForecastingParams,
    operationName,
    dailyForecastConfig,
    getFolderInfo,
    uniqueTransactionId,
  );

  return processDMFOperations(
    operationName,
    accessToken,
    dailyForecastingParams.site,
    filePaths,
    dailyForecastConfig.uniqueFileName,
    getFolderInfo.destinationZipPath,
    uniqueTransactionId,
  );
}

export default processDailyForecast;
