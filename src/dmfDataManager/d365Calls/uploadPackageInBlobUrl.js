import axios from 'axios';
import logger from '../../utils/logger.js';
import MESSAGES from '../../constants/messagesConstants.js';
import {createZipBufferContent} from '../blobStorageFileManager.js';
import ErrorTypes from '../../exceptions/errorTypes.js';
import errorHandlingFunctions from '../../exceptions/exceptionHandling.js';

/**
 * Makes axios call to uploads the package in blob url
 * @author Aman Jain <c_amanjain@costco.com>
 * @param {any} blobUrl
 * @param {any} operationName
 * @param {any} filePaths
 * @param {any} destinationZipPath
 * @param {any} uniqueTransactionId
 * @returns { Promise<{status: number;blobUrl: any;}>}
 */
export default async function uploadPackageInBlobUrl(
  blobUrl,
  operationName,
  filePaths,
  destinationZipPath,
  uniqueTransactionId,
) {
  const methodName = 'uploadPackageInBlobUrl > uploadPackageInBlobUrl';
  const fileContent = await createZipBufferContent(filePaths, destinationZipPath);

  logger.logInfo({
    correlationId: uniqueTransactionId,
    operationName,
    message: MESSAGES.DMF_CLIENT.UPLOAD_PACKAGE,
  });

  const result = await uploadPackage(fileContent, blobUrl, operationName, uniqueTransactionId);

  logger.logInfo({
    correlationId: uniqueTransactionId,
    operationName,
    message: MESSAGES.DMF_CLIENT.UPLOAD_PACKAGE_SUCCESS,
    methodInfo: methodName,
  });
  logger.logDebug({
    correlationId: uniqueTransactionId,
    operationName,
    response: result,
    methodInfo: methodName,
  });

  return {status: result, blobUrl: blobUrl};
}

async function uploadPackage(fileContent, blobUrl, operationName, uniqueTransactionId) {
  const config = {
    method: 'put',
    maxBodyLength: Infinity,
    url: blobUrl,
    headers: {
      'x-ms-blob-type': 'BlockBlob',
      'Content-Type': 'application/zip',
    },
    data: fileContent,
  };

  const status = (await axios.request(config))?.status;

  if (status !== 201) {
    const failedMessage = `${MESSAGES.DMF_CLIENT.UPLOAD_PACKAGE_FAILED} - ${status}`;
    errorHandlingFunctions.handleErrorResponse(
      operationName,
      '',
      failedMessage,
      'uploadPackageInBlobUrl > UploadPackage',
      ErrorTypes.AXIOS_ERROR.ERR_BAD_RESPONSE,
      uniqueTransactionId,
    );
    throw new Error(failedMessage);
  }

  return status;
}
