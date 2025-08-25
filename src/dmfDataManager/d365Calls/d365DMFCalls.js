import config from '../../config/config.js';
import errorHandlingFunctions from '../../exceptions/exceptionHandling.js';
import getUploadUrl from './getUploadUrl.js';
import importPackageToD365 from './notifyUploadPackageToD365.js';
import logger from '../../utils/logger.js';
import MESSAGES from '../../constants/messagesConstants.js';
import uploadPackageInBlobUrl from './uploadPackageInBlobUrl.js';

const d365Config = config.D365_CONFIG;
const baseUrl = d365Config.BASEURL;
const notifyUrl = baseUrl.concat(d365Config.DMF_CLIENT.NOTIFY_URL);
const azureWriteUrl = baseUrl.concat(d365Config.DMF_CLIENT.AZURE_WRITE_URL);

/**
 * Common file for all dmf related api to makes axios call to get execution status id
 * @author Aman Jain <c_amanjain@costco.com>
 * @param {any} operationName
 * @param {any} accessToken
 * @param {any} site
 * @param {any} filePaths
 * @param {any} uniqueFileName
 * @param {any} destinationZipPath
 * @param {any} uniqueTransactionId
 * @returns {Promise<{executionId: any;status: string;} | {status: string;error: any;}>}
 */
async function processDMFOperations(
  operationName,
  accessToken,
  site,
  filePaths,
  uniqueFileName,
  destinationZipPath,
  uniqueTransactionId,
) {
  const messageStatus = MESSAGES.EXECUTION_STATUS;
  const methodName = 'd365DMFCalls > processDMFOperations';
  return getUploadUrl(
    accessToken,
    azureWriteUrl,
    uniqueFileName,
    operationName,
    uniqueTransactionId,
  )
    .then(blobUrl =>
      uploadPackageInBlobUrl(
        blobUrl,
        operationName,
        filePaths,
        destinationZipPath,
        uniqueTransactionId,
      ),
    )
    .then(uploadPackageResponse =>
      importPackageToD365(
        accessToken,
        uploadPackageResponse.blobUrl,
        notifyUrl,
        uniqueFileName,
        site,
        operationName,
        uniqueTransactionId,
      ),
    )
    .then(executionId => {
      logger.logInfo({
        correlationId: uniqueTransactionId,
        operationName,
        message: MESSAGES.DMF_CLIENT.FETCH_EXECUTION_ID,
        executionID: executionId,
        methodInfo: methodName,
      });

      return {
        executionId: executionId,
        status: messageStatus.OK,
      };
    })
    .catch(error => {
      errorHandlingFunctions.handleErrorResponse(
        operationName,
        error,
        MESSAGES.DMF_CLIENT.DMF_FAILED,
        methodName,
        '',
        uniqueTransactionId,
      );
      return {
        status: messageStatus.ERROR,
        error: error,
      };
    });
}

export default processDMFOperations;
