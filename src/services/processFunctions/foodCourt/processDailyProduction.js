import {getFolderDetails} from '../../../dmfDataManager/fileOperationMethods.js';
import {copyStaticFilesInDynamicBlobStorage} from '../../../dmfDataManager/blobStorageFileManager.js';
import d365ConfigConstants from '../../../utils/constantsConfig.js';
import dailyProductionListUpdateXmlData from '../../../dmfDataManager/dmfDataTransformers/foodCourt/updateDailyProductionTransformer.js';
import processDMFOperations from '../../../dmfDataManager/d365Calls/d365DMFCalls.js';
import MESSAGES from '../../../constants/messagesConstants.js';
import QUEUE_TRIGGER_FUNCTION_NAMES from '../../../constants/azureFunctionConstant.js';
import path from 'path';

/**
 *  FoodCourt process daily Poduction Api.
 * @author Fathima S <c_fs@costco.com>
 * @description Starting point for dmf calls where all dmf operation for cofirm and complete daily production packages,
 * copy files in blob and DMF enpoint calls are performed.
 * @param {any} task - queue message
 * @returns {Promise<{executionId: any;status: string;} | {status: string;error: any;}>}
 */
async function processDailyProduction(task) {
  const operationName =
    task.operationName ?? QUEUE_TRIGGER_FUNCTION_NAMES.FOODCOURT_DAILY_PRODUCTION;
  const updateDailyProductionFCParams = task.data;
  const accessToken = task.accessToken;
  const uniqueTransactionId = task.correlationId;

  const dailyProductionConfig = d365ConfigConstants.dailyProductionFoodCourtConfig();
  let filePaths = [];
  let getFolderInfo;
  if (updateDailyProductionFCParams.action === MESSAGES.DAILY_PRODUCTION_ACTION.CONFIRM) {
    getFolderInfo = await getFolderDetails(
      dailyProductionConfig.uniqueFileName,
      dailyProductionConfig.confirmFolderPath,
      updateDailyProductionFCParams,
    );

    filePaths = [
      ...getFolderInfo.staticFilePaths,
      `${path.join(getFolderInfo.sourcePath, dailyProductionConfig.xmlFileName)}`,
    ];
    await copyStaticFilesInDynamicBlobStorage(
      dailyProductionConfig.confirmFolderPath,
      operationName,
      getFolderInfo,
      uniqueTransactionId,
    );
  } else {
    getFolderInfo = await getFolderDetails(
      dailyProductionConfig.uniqueFileName,
      dailyProductionConfig.completeFolderPath,
      updateDailyProductionFCParams,
    );

    filePaths = [
      ...getFolderInfo.staticFilePaths,
      `${path.join(getFolderInfo.sourcePath, dailyProductionConfig.xmlFileName)}`,
    ];
    await copyStaticFilesInDynamicBlobStorage(
      dailyProductionConfig.completeFolderPath,
      operationName,
      getFolderInfo,
      uniqueTransactionId,
    );
  }

  await dailyProductionListUpdateXmlData(
    updateDailyProductionFCParams,
    operationName,
    dailyProductionConfig,
    getFolderInfo,
    uniqueTransactionId,
  );

  return processDMFOperations(
    operationName,
    accessToken,
    updateDailyProductionFCParams.site,
    filePaths,
    dailyProductionConfig.uniqueFileName,
    getFolderInfo.destinationZipPath,
    uniqueTransactionId,
  );
}

export default processDailyProduction;
