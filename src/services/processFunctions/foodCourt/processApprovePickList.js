import {getFolderDetails} from '../../../dmfDataManager/fileOperationMethods.js';
import {copyStaticFilesInDynamicBlobStorage} from '../../../dmfDataManager/blobStorageFileManager.js';
import d365ConfigConstants from '../../../utils/constantsConfig.js';
import approvePickListUpdateXmlData from '../../../dmfDataManager/dmfDataTransformers/foodCourt/approvePickListTransformer.js';
import processDMFOperations from '../../../dmfDataManager/d365Calls/d365DMFCalls.js';
import path from 'path';
import QUEUE_TRIGGER_FUNCTION_NAMES from '../../../constants/azureFunctionConstant.js';

/**
 *  FoodCourt process approve picklist Api.
 * @author Fathima S <c_fs@costco.com>
 * @description Starting point for dmf calls where all dmf operation update the package,
 * copy files in blob and DMF enpoint calls are performed.
 * @param {any} task - queue message
 * @returns {Promise<{executionId: any;status: string;} | {status: string;error: any;}>}
 */
async function processApprovePickListFoodCourt(task) {
  const operationName =
    task.operationName ?? QUEUE_TRIGGER_FUNCTION_NAMES.FOODCOURT_APPROVE_PICKLIST;
  const approvePickListParam = task.data;
  const accessToken = task.accessToken;
  const uniqueTransactionId = task.correlationId;
  const approvePickListConfig = d365ConfigConstants.approvePickListFoodCourtConfig();
  const getFolderInfo = await getFolderDetails(
    approvePickListConfig.uniqueFileName,
    approvePickListConfig.approvePickListFolderPath,
    approvePickListParam,
  );

  const filePaths = [
    ...getFolderInfo.staticFilePaths,
    `${path.join(getFolderInfo.sourcePath, approvePickListConfig.approvePickListXmlFileName)}`,
  ];

  await copyStaticFilesInDynamicBlobStorage(
    approvePickListConfig.approvePickListFolderPath,
    operationName,
    getFolderInfo,
    uniqueTransactionId,
  );

  await approvePickListUpdateXmlData(
    approvePickListParam,
    operationName,
    approvePickListConfig,
    getFolderInfo,
    uniqueTransactionId,
  );

  return processDMFOperations(
    operationName,
    accessToken,
    approvePickListParam.site,
    filePaths,
    approvePickListConfig.uniqueFileName,
    getFolderInfo.destinationZipPath,
    uniqueTransactionId,
  );
}

export default processApprovePickListFoodCourt;
