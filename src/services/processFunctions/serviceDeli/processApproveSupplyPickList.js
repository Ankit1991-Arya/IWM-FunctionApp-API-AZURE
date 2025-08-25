import {getFolderDetails} from '../../../dmfDataManager/fileOperationMethods.js';
import {copyStaticFilesInDynamicBlobStorage} from '../../../dmfDataManager/blobStorageFileManager.js';
import d365ConfigConstants from '../../../utils/constantsConfig.js';
import approveSupplyPickListUpdateXmlData from '../../../dmfDataManager/dmfDataTransformers/serviceDeli/approveSupplyPickListTransformer.js';
import processDMFOperations from '../../../dmfDataManager/d365Calls/d365DMFCalls.js';
import path from 'path';
import QUEUE_TRIGGER_FUNCTION_NAMES from '../../../constants/azureFunctionConstant.js';
/**
 *  Service Deli process approve supply pick list Api.
 * @author B Govinda Narendra <c_bnarendra@costco.com>
 * @description Starting point for dmf calls and all the dmf operations are performed
 * @param {any} task - queue message
 * @returns {Promise<{executionId: any;status: string;} | {status: string;error: any;}>}
 */
async function processApproveSupplyPickList(task) {
  const reactParams = task.data;

  const accessToken = task.accessToken;

  const operationName =
    task.operationName ?? QUEUE_TRIGGER_FUNCTION_NAMES.SERVICEDELI_APPROVE_SUPPLYPICKLIST;

  const uniqueTransactionId = task.correlationId;

  const approveSupplyPickListConfig = d365ConfigConstants.approveSupplyPickListServiceDeliConfig();

  const getFolderInfo = await getFolderDetails(
    approveSupplyPickListConfig.uniqueFileName,
    approveSupplyPickListConfig.approveSupplyPickListFolderPath,
    reactParams,
  );

  const filePaths = [
    ...getFolderInfo.staticFilePaths,
    `${path.join(getFolderInfo.sourcePath, approveSupplyPickListConfig.approveSupplyPickListXmlFileName)}`,
  ];

  await copyStaticFilesInDynamicBlobStorage(
    approveSupplyPickListConfig.approveSupplyPickListFolderPath,
    operationName,
    getFolderInfo,
    uniqueTransactionId,
  );

  await approveSupplyPickListUpdateXmlData(
    reactParams,
    operationName,
    approveSupplyPickListConfig,
    getFolderInfo,
    uniqueTransactionId,
  );

  return processDMFOperations(
    operationName,
    accessToken,
    reactParams.site,
    filePaths,
    approveSupplyPickListConfig.uniqueFileName,
    getFolderInfo.destinationZipPath,
    uniqueTransactionId,
  );
}
export default processApproveSupplyPickList;
