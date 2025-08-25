/**
 * Constant file for the messages function to declare and use in the application.
 * @author Aman Jain <c_amanjain@costco.com>
 */
const MESSAGES_FUNCTIONS = {
  COSMOS_OPERATION_VALIDATION_FAILED: {
    message: (operationName, parameter) =>
      `Cosmos DB Operation '${operationName}' failed. Invalid '${parameter}'`,
  },
  INVOKE_PROCESS_FUNCTION: {
    message: functionName =>
      `Ready to invoke ${functionName} process function to fetch executionId`,
  },
  APP_CONFIG_FETCH_FAILED: {
    message: (appName, keyName, error) =>
      `Could not find App config setting for ${appName}-${keyName} - ${error}`,
  },
};

export default MESSAGES_FUNCTIONS;
