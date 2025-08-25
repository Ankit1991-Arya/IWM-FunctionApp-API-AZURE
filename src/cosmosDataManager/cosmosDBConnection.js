import {CosmosClient} from '@azure/cosmos';
import {cosmosConfiguration} from '../config/cosmosConfig.js';
import errorHandlingFunctions from '../exceptions/exceptionHandling.js';
import MESSAGES from '../constants/messagesConstants.js';
import userFunctions from '../utils/userFunctions.js';

let client;
/**
 * File to keep the cosmos database connectios..
 * @author Aman Jain <c_amanjain@costco.com>
 */
const cosmosDB = {
  cosmosClient: () => {
    const endpoint = cosmosConfiguration.hostName;
    const key = cosmosConfiguration.authKey;
    try {
      if (userFunctions.isEmpty(client)) {
        client = new CosmosClient({endpoint, key});
      }
    } catch (error) {
      const failedMessage = MESSAGES.COSMOSDB.COSMOSDB_CONNECTION_FAILED;
      errorHandlingFunctions.handleErrorResponse(
        'Cosmos DB Connection',
        error,
        failedMessage,
        'cosmosDBConnection > cosmosClient',
        '',
      );
      throw new Error(failedMessage);
    }
    return client;
  },
};

export default cosmosDB;
