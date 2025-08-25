import MESSAGES from '../constants/messagesConstants.js';
import getAppConfigValue from '../utils/appConfigUtils.js';
import userFunctions from '../utils/userFunctions.js';

const CONNECTION_STRING = await getAppConfigValue('azureBlobStorageConnectionString');
const STATIC_PACKAGE_CONTAINER = await getAppConfigValue('staticPackageContainerName');
const DYNAMIC_PACKAGE_CONTAINER = await getAppConfigValue('dynamicPackageContainerName');
/**
 * Config file to keep the configurations related to Azure blob storage services.
 * @author Aman Jain <c_amanjain@costco.com>
 * @returns {Promise<{CONNECTION_STRING: any;STATIC_PACKAGE_CONTAINER: any;DYNAMIC_PACKAGE_CONTAINER: any;}>}
 */
const getAzureBlobStorageConfig = async () => {
  if (
    userFunctions.isEmpty(CONNECTION_STRING) ||
    userFunctions.isEmpty(STATIC_PACKAGE_CONTAINER) ||
    userFunctions.isEmpty(DYNAMIC_PACKAGE_CONTAINER)
  ) {
    throw new Error(MESSAGES.COMMON.AZURE_STORAGE_CONFIGURATION_FETCH_FAILED);
  }

  return {
    CONNECTION_STRING,
    STATIC_PACKAGE_CONTAINER,
    DYNAMIC_PACKAGE_CONTAINER,
  };
};
const azureBlobStorageConfig = await getAzureBlobStorageConfig();

export default azureBlobStorageConfig;
