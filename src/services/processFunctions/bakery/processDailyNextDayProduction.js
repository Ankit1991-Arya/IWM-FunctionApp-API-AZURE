import {getFolderDetails} from '../../../dmfDataManager/fileOperationMethods.js';
import {copyStaticFilesInDynamicBlobStorage} from '../../../dmfDataManager/blobStorageFileManager.js';
import d365ConfigConstants from '../../../utils/constantsConfig.js';
import dailyNextDayProductionUpdateXmlData from '../../../dmfDataManager/dmfDataTransformers/bakery/updateDailyNextDayProductionTransformer.js';
import processDMFOperations from '../../../dmfDataManager/d365Calls/d365DMFCalls.js';
import path from 'path';
import QUEUE_TRIGGER_FUNCTION_NAMES from '../../../constants/azureFunctionConstant.js';

/**
 *  Bakery process daily next day production Api.
 * @author Ankit Kumar <c_akumarm@costco.com>
 * @description Starting point for dmf calls where all dmf operation update trans packages,
 * copy files in blob and DMF enpoint calls are performed.
 * @param {any} task - queue message
 * @returns {Promise<{executionId: any;status: string;} | {status: string;error: any;}>}
 */

async function processDailyNextDayProduction(task) {
  const adjustDailyParams = task.data;

  const accessToken = task.accessToken;

  const operationName =
    task.operationName ?? QUEUE_TRIGGER_FUNCTION_NAMES.BAKERY_DAILY_NEXT_DAY_PRODUCTION;

  const uniqueTransactionId = task.correlationId;

  const dailyNextDayProductionConfig = d365ConfigConstants.dailyNextDayProductionBakeryConfig();

  const getFolderInfo = await getFolderDetails(
    dailyNextDayProductionConfig.uniqueFileName,
    dailyNextDayProductionConfig.dailyNextDayProductionFolderPath,
    adjustDailyParams,
  );

  const filePaths = [
    ...getFolderInfo.staticFilePaths,
    `${path.join(getFolderInfo.sourcePath, dailyNextDayProductionConfig.dailyNextDayProductionPercentageXmlFileName)}`,
  ];

  await copyStaticFilesInDynamicBlobStorage(
    dailyNextDayProductionConfig.dailyNextDayProductionFolderPath,
    operationName,
    getFolderInfo,
    uniqueTransactionId,
  );

  await dailyNextDayProductionUpdateXmlData(
    adjustDailyParams,
    operationName,
    dailyNextDayProductionConfig,
    getFolderInfo,
    uniqueTransactionId,
  );

  return processDMFOperations(
    operationName,
    accessToken,
    adjustDailyParams.site,
    filePaths,
    dailyNextDayProductionConfig.uniqueFileName,
    getFolderInfo.destinationZipPath,
    uniqueTransactionId,
  );
}

export default processDailyNextDayProduction;
