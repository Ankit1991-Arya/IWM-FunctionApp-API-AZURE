import {BlobServiceClient} from '@azure/storage-blob';
import errorHandlingFunctions from '../exceptions/exceptionHandling.js';
import MESSAGES from '../constants/messagesConstants.js';
import path from 'path';
import JSZip from 'jszip';
import azureBlobStorageConfig from '../config/azureBlobStorageConfig.js';

const blobServiceClient = BlobServiceClient.fromConnectionString(
  azureBlobStorageConfig.CONNECTION_STRING,
);
const staticPackageContainerClient = blobServiceClient.getContainerClient(
  azureBlobStorageConfig.STATIC_PACKAGE_CONTAINER,
);
const dynamicPackageContainerClient = blobServiceClient.getContainerClient(
  azureBlobStorageConfig.DYNAMIC_PACKAGE_CONTAINER,
);

/**
 * Function writes the blob content in dynamic folder
 * @author Aman Jain <c_amanjain@costco.com>
 * @param {any} filePath - Dynamic folder file path
 * @param {any} updatedXmlData - updted xml data
 * @param {any} operationName -For logging
 * @param {any} uniqueTransactionId
 * @returns {boolean}
 */
export async function writeFileInBlobStorage(
  filePath,
  updatedXmlData,
  operationName,
  uniqueTransactionId,
) {
  try {
    const blockBlobClient = dynamicPackageContainerClient.getBlockBlobClient(filePath);
    await blockBlobClient.upload(updatedXmlData, updatedXmlData.length);
    return true;
  } catch (err) {
    const failedMessage = MESSAGES.DMF_CLIENT.XML_DATA_WRITE_FAILED;
    const methodName = 'blobStorageFileManager > writeFileInBlobStorage';
    errorHandlingFunctions.handleErrorResponse(
      operationName,
      err,
      failedMessage,
      methodName,
      '',
      uniqueTransactionId,
    );
    throw new Error(failedMessage);
  }
}
/**
 * Function reads the blob contents from static folder and write in dynamic folder
 * @author Aman Jain <c_amanjain@costco.com>
 * @param {any} sourceRootFolderPath - Dynamic folder file path
 * @param {any} operationName -For logging
 * @param {any} getFolderInfo -Folder configuratin and paths
 * @param {any} uniqueTransactionId
 */
export async function copyStaticFilesInDynamicBlobStorage(
  sourceRootFolderPath,
  operationName,
  getFolderInfo,
  uniqueTransactionId,
) {
  try {
    for (const fileName of getFolderInfo.staticFiles) {
      const staticFilePath = path.join(sourceRootFolderPath, fileName);
      const dynamicDataFilePath = path.join(getFolderInfo.sourcePath, fileName);
      const staticFileXmlData = await getXmlFileDataFromBlobStorage(
        staticFilePath,
        operationName,
        uniqueTransactionId,
      );
      writeFileInBlobStorage(
        dynamicDataFilePath,
        staticFileXmlData,
        operationName,
        uniqueTransactionId,
      );
    }
  } catch (err) {
    const methodName = 'blobStorageFileManager > copyStaticFilesInDynamicBlobStorage';
    const failedMessage = MESSAGES.DMF_CLIENT.XML_DATA_WRITE_FAILED;
    errorHandlingFunctions.handleErrorResponse(
      operationName,
      err,
      failedMessage,
      methodName,
      '',
      uniqueTransactionId,
    );
    throw new Error(failedMessage);
  }
}
/**
 * This function reads the blob contents from static folder
 * @author Aman Jain <c_amanjain@costco.com>
 * @param {any} filePath - File path
 * @param {any} operationName -for logging
 * @param {any} uniqueTransactionId
 * @returns {Promise<any>}
 */
export async function getXmlFileDataFromBlobStorage(filePath, operationName, uniqueTransactionId) {
  try {
    const blobClient = staticPackageContainerClient.getBlobClient(filePath);
    const downloadResponse = await blobClient.download();
    const downloaded = await streamToBuffer(downloadResponse.readableStreamBody);
    return downloaded.toString();
  } catch (err) {
    const methodName = 'blobStorageFileManager > getXmlFileDataFromBlobStorage';
    const failedMessage = MESSAGES.DMF_CLIENT.XML_DATA_READ_FAILED;
    errorHandlingFunctions.handleErrorResponse(
      operationName,
      err,
      failedMessage,
      methodName,
      '',
      uniqueTransactionId,
    );
    throw new Error(failedMessage);
  }
}
/**
 * To read the blob contents and return the data for file creation
 * @author Aman Jain <c_amanjain@costco.com>
 * @param {any} filePaths - File paths
 * @returns array of objects with readStream and name
 */
async function readDynamicFilesFromBlobStorage(filePaths) {
  const inputSources = [];
  for (const filepath of filePaths) {
    const blobClient = dynamicPackageContainerClient.getBlobClient(filepath);
    const downloadResponse = await blobClient.download(0);
    inputSources.push({
      readStream: downloadResponse,
      name: path.basename(filepath),
    });
  }
  return inputSources;
}
/**
 * Function convert stream content to buffer.
 * @author Aman Jain <c_amanjain@costco.com>
 * @param {any} readableStream -  file stream data
 * @returns {Promise<any>} - Represent zip file buffer content.
 */
async function streamToBuffer(readableStream) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    readableStream.on('data', data => {
      chunks.push(data instanceof Buffer ? data : Buffer.from(data, 'utf-8'));
    });
    readableStream.on('end', () => {
      resolve(Buffer.concat(chunks));
    });
    readableStream.on('error', reject);
  });
}
/**
 * Function return zip file buffer content.
 * @author Aman Jain <c_amanjain@costco.com>
 * @description Steps are happening in the function:
 * 1.Read file contents from dynamic blob storage.
 * 2.Create zip file using JSzip npm package.
 * 3.Store zip file in dynamic zipFile blob storage folder.
 * 4.Return zip buffer content.
 * @param {any} filePaths - All package files in the form of string of array
 * @param {any} destinationZipPath -  file path to store zip file
 * @returns {Promise<Buffer>} - Represent zip file buffer content.
 */
export async function createZipBufferContent(filePaths, destinationZipPath) {
  const inputSources = await readDynamicFilesFromBlobStorage(filePaths);
  const zip = new JSZip();

  for (const fileContent of inputSources) {
    const content = await streamToBuffer(fileContent.readStream.readableStreamBody);
    zip.file(fileContent.name, content);
  }

  const zipBuffer = await zip.generateAsync({type: 'nodebuffer'});

  dynamicPackageContainerClient.getBlockBlobClient(destinationZipPath).uploadData(zipBuffer);
  return zipBuffer;
}
