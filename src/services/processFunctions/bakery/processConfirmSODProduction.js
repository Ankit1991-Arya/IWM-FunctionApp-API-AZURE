import {getFolderDetails} from '../../../dmfDataManager/fileOperationMethods.js';
import {copyStaticFilesInDynamicBlobStorage} from '../../../dmfDataManager/blobStorageFileManager.js';
import d365ConfigConstants from '../../../utils/constantsConfig.js';
import confirmSODProductionUpdateXmlData from '../../../dmfDataManager/dmfDataTransformers/bakery/confirmSODProductionTransformer.js';
import processDMFOperations from '../../../dmfDataManager/d365Calls/d365DMFCalls.js';
import path from 'path';
import QUEUE_TRIGGER_FUNCTION_NAMES from '../../../constants/azureFunctionConstant.js';

/**
 *  Bakery process confirm start of the day production plan Api.
 * @author Shishir Katiyar <c_skatiyar@costco.com>
 * @description Starting point for dmf calls where all dmf operation update trans and percentage packages,
 * copy files in blob and DMF enpoint calls are performed.
 * @param {any} task - queue message
 * @returns {Promise<{executionId: any;status: string;} | {status: string;error: any;}>}
 */
async function processConfirmSODProduction(task) {
  const operationName =
    task.operationName ?? QUEUE_TRIGGER_FUNCTION_NAMES.BAKERY_CONFIRMSODPRODUCTION;

  const updateSODParams = task.data;

  const accessToken = task.accessToken;

  const uniqueTransactionId = task.correlationId;

  const confirmSODProductionConfig = d365ConfigConstants.confirmSODProductionBakeryConfig();

  const getFolderInfo = await getFolderDetails(
    confirmSODProductionConfig.uniqueFileName,
    confirmSODProductionConfig.rootFolderPath,
    updateSODParams,
  );

  const filePaths = [
    ...getFolderInfo.staticFilePaths,
    `${path.join(getFolderInfo.sourcePath, confirmSODProductionConfig.xmlFileName)}`,
  ];

  await copyStaticFilesInDynamicBlobStorage(
    confirmSODProductionConfig.rootFolderPath,
    operationName,
    getFolderInfo,
    uniqueTransactionId,
  );

  await confirmSODProductionUpdateXmlData(
    updateSODParams,
    operationName,
    confirmSODProductionConfig,
    getFolderInfo,
    uniqueTransactionId,
  );

  return processDMFOperations(
    operationName,
    accessToken,
    updateSODParams.site,
    filePaths,
    confirmSODProductionConfig.uniqueFileName,
    getFolderInfo.destinationZipPath,
    uniqueTransactionId,
  );
}

export default processConfirmSODProduction;
