import {Builder, parseString} from 'xml2js';
import path from 'path';
import {writeFileInBlobStorage} from './blobStorageFileManager.js';
import d365ConfigConstants from '../utils/constantsConfig.js';

/**
 *  This function converts and returns the given xml data in JSON format.
 * @author Aman Jain <c_amanjain@costco.com>
 * @param {any} xmlData - xml file data
 * @returns {Promise<any>} -return parse string data
 */
export async function parseXmlData(xmlData) {
  return new Promise((resolve, reject) => {
    parseString(xmlData, function (err, json) {
      if (err) {
        reject(err);
      } else {
        resolve(json);
      }
    });
  });
}
/**
 *  This function uses the above functions to update the xml package folders.
 * @author Aman Jain <c_amanjain@costco.com>
 * @param {any} packageConfig - Package related config like filename
 * @param {any} operationName - For logging
 * @param {any} updatedXmlData - xml data
 * @param {any} getFolderInfo - blob storage folder information
 * @param {any} uniqueTransactionId -For logging
 * @returns {Promise<boolean>} -Return true/false
 */
export async function updateXmlPackageFolder(
  packageConfig,
  operationName,
  updatedXmlData,
  getFolderInfo,
  uniqueTransactionId,
) {
  const dynamicDataFilePath = path.join(getFolderInfo.sourcePath, packageConfig.xmlFileName);

  return writeFileInBlobStorage(
    dynamicDataFilePath,
    updatedXmlData,
    operationName,
    uniqueTransactionId,
  );
}
/**
 * This functions provides us with details of the  package which will be used in the above functions.
 * @author Aman Jain <c_amanjain@costco.com>
 * @param {any} uniqueFileName - Filename of package
 * @param {any} folderPath - Storage blob folder path
 * @param {any} params - Queue message data params
 * @returns {Promise<{sourcePath: string;destinationZipPath: string;staticFiles: any;staticFilePaths: string[];}>}
 */
export async function getFolderDetails(uniqueFileName, folderPath, params) {
  const folderName = `${uniqueFileName}${params.warehouseId}${params.departmentId}${params.site}${new Date().getTime()}`;

  const sourceFolderPath = path.join(folderPath, `dataFiles/${folderName}`);

  const destinationZipPath = path.join(folderPath, `zipFiles/${folderName}.zip`);

  const staticFiles = d365ConfigConstants.staticFiles().staticFileNames;

  const staticFilePaths = [
    `${path.join(sourceFolderPath, staticFiles[0])}`,
    `${path.join(sourceFolderPath, staticFiles[1])}`,
  ];

  return {
    sourcePath: sourceFolderPath,
    destinationZipPath: destinationZipPath,
    staticFiles: staticFiles,
    staticFilePaths: staticFilePaths,
  };
}
/**
 * This function helps in building the xml data as per the format required by the d365 entities.
 * @author Aman Jain <c_amanjain@costco.com>
 * @param {any} packageEntities - xml file entities information
 * @param {any} params - Queue message data params
 * @param {any} jsonData - Entity in the form of Json data object
 * @returns {Promise<string>}
 */
export async function buildXmlData(packageEntities, params, jsonData) {
  const entities = packageEntities;

  entities.splice(0, entities.length);

  entities.push(...params);

  const builder = new Builder();

  return builder.buildObject(jsonData);
}
