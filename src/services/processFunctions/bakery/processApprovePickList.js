import {getFolderDetails} from '../../../dmfDataManager/fileOperationMethods.js';
import {copyStaticFilesInDynamicBlobStorage} from '../../../dmfDataManager/blobStorageFileManager.js';
import d365ConfigConstants from '../../../utils/constantsConfig.js';
import approvePickListBakeryUpdateXmlData from '../../../dmfDataManager/dmfDataTransformers/bakery/approvePickListBakeryTransformer.js';
import processDMFOperations from '../../../dmfDataManager/d365Calls/d365DMFCalls.js';
import path from 'path';
import QUEUE_TRIGGER_FUNCTION_NAMES from '../../../constants/azureFunctionConstant.js';

/**
 *  Bakery process approve picklist Api.
 * @author Shishir Katiyar <c_skatiyar@costco.com>
 * @description Starting point for dmf calls where all dmf related activity happens.
 * @param {any} task - queue message
 * @returns {Promise<{executionId: any;status: string;} | {status: string;error: any;}>}
 */
async function processApprovePickList(task) {
  const operationName = task.operationName ?? QUEUE_TRIGGER_FUNCTION_NAMES.BAKERY_APPROVE_PICKLIST;

  const approvedPickList = task.data;

  const accessToken = task.accessToken;

  const uniqueTransactionId = task.correlationId;

  const approvePickListBakeryConfig = d365ConfigConstants.approvePickListBakeryConfig();

  const getFolderInfo = await getFolderDetails(
    approvePickListBakeryConfig.uniqueFileName,
    approvePickListBakeryConfig.extractedFolderPath,
    approvedPickList,
  );

  const filePaths = [
    ...getFolderInfo.staticFilePaths,
    `${path.join(getFolderInfo.sourcePath, approvePickListBakeryConfig.xmlFileName)}`,
  ];

  await copyStaticFilesInDynamicBlobStorage(
    approvePickListBakeryConfig.extractedFolderPath,
    operationName,
    getFolderInfo,
    uniqueTransactionId,
  );

  await approvePickListBakeryUpdateXmlData(
    approvedPickList,
    operationName,
    approvePickListBakeryConfig,
    getFolderInfo,
    uniqueTransactionId,
  );

  return processDMFOperations(
    operationName,
    accessToken,
    approvedPickList.site,
    filePaths,
    approvePickListBakeryConfig.uniqueFileName,
    getFolderInfo.destinationZipPath,
    uniqueTransactionId,
  );
}

export default processApprovePickList;
