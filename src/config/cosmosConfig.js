import MESSAGES from '../constants/messagesConstants.js';
import getAppConfigValue from '../utils/appConfigUtils.js';
import userFunctions from '../utils/userFunctions.js';

const HOST_NAME = await getAppConfigValue('cosmosDBHostName');
const MASTER_KEY = await getAppConfigValue('cosmosDBHostMasterKey');
const DATABASE_NAME = await getAppConfigValue('cosmosDBDatabaseName');

if (
  userFunctions.isEmpty(HOST_NAME) ||
  userFunctions.isEmpty(MASTER_KEY) ||
  userFunctions.isEmpty(DATABASE_NAME)
) {
  throw new Error(MESSAGES.COSMOSDB.COSMOSDB_CONFIGURATION_FETCH_FAILED);
}
/**
 * CosmosvConfiguration file.
 * @author Aman Jain <c_amanjain@costco.com>
 * @description Config file to keep the configurations related to cosmos database.
 */
export const cosmosConfiguration = {
  hostName: HOST_NAME,
  authKey: MASTER_KEY,
  databaseId: DATABASE_NAME,
  containerId: 'IWM-GraphQL-API',
};
