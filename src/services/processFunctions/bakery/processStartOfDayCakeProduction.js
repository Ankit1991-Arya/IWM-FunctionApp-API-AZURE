import {getFolderDetails} from '../../../dmfDataManager/fileOperationMethods.js';
import {copyStaticFilesInDynamicBlobStorage} from '../../../dmfDataManager/blobStorageFileManager.js';
import d365ConfigConstants from '../../../utils/constantsConfig.js';
import startOfDayCakeProductionUpdateXmlData from '../../../dmfDataManager/dmfDataTransformers/bakery/confirmStartOfDayCakeProductionTransformer.js';
import processDMFOperations from '../../../dmfDataManager/d365Calls/d365DMFCalls.js';
import QUEUE_TRIGGER_FUNCTION_NAMES from '../../../constants/azureFunctionConstant.js';
import path from 'path';

/**
 *  Bakery start of day cake production Api.
 * @author Fathima S <c_fs@costco.com>
 * @description Starting point for dmf calls where all dmf operation for backup itemlist and freezer itemlist packages,
 * copy files in blob and DMF enpoint calls are performed.
 * @param {any} task - queue message
 * @returns {Promise<{executionId: any;status: string;} | {status: string;error: any;}>}
 */
async function processStartOfDayCakeProduction(task) {
  const operationName =
    task.operationName ?? QUEUE_TRIGGER_FUNCTION_NAMES.BAKERY_SOD_CAKE_PRODUCTION;

  const sodCakeProductionParam = task.data;

  const accessToken = task.accessToken;

  const uniqueTransactionId = task.correlationId;

  const sodCakeProductionConfig = d365ConfigConstants.startOfDayCakeProductionBakeryConfig();

  const getFolderInfo = await getFolderDetails(
    sodCakeProductionConfig.uniqueFileName,
    sodCakeProductionConfig.sodCakeProductionFolderPath,
    sodCakeProductionParam,
  );

  const filePaths = [
    ...getFolderInfo.staticFilePaths,
    `${path.join(getFolderInfo.sourcePath, sodCakeProductionConfig.backUpItemListXmlFileName)}`,
    `${path.join(getFolderInfo.sourcePath, sodCakeProductionConfig.freezerItemListXmlFileName)}`,
  ];

  await copyStaticFilesInDynamicBlobStorage(
    sodCakeProductionConfig.sodCakeProductionFolderPath,
    operationName,
    getFolderInfo,
    uniqueTransactionId,
  );

  await startOfDayCakeProductionUpdateXmlData(
    sodCakeProductionParam,
    operationName,
    sodCakeProductionConfig,
    getFolderInfo,
    uniqueTransactionId,
  );

  return processDMFOperations(
    operationName,
    accessToken,
    sodCakeProductionParam.site,
    filePaths,
    sodCakeProductionConfig.uniqueFileName,
    getFolderInfo.destinationZipPath,
    uniqueTransactionId,
  );
}

export default processStartOfDayCakeProduction;
