/**
 * Constant file for the messages to declare and use in the application.
 * @author Aman Jain <c_amanjain@costco.com>
 */
const MESSAGES = {
  COMMON: {
    INVALID_LOG_TYPE: 'Wrong log type inputted. Must input a valid entry from the LOG_TYPE',
    FETCH_EXECUTION_STATUS_SUCCESS: 'Execution status fetch successfully',
    FETCH_EXECUTION_STATUS_FAILED: 'Failed to fetch the execution status',
    QUEUE_INSERT_SUCCESS: 'Data inserted in queue successfully',
    MESSAGE_NOT_FOUND_IN_QUEUE: 'Data is not processed in service bus queue function',
    INPUT_PARAMS_NOT_FOUND: 'Input parameters are not available in received request',
    CONNECTIONSTRING_ERROR:
      'Remote configuration is missing. Please check- /src/constants/appConfigConstants.js',
    ACCESSTOKEN_NOT_PROVIDED: 'Unauthorized, access token is not provided',
    AZURE_STORAGE_CONFIGURATION_FETCH_FAILED: 'Azure Storage account details are not configured',
    D365_CONFIGURATION_FETCH_FAILED: 'D365 connect configuration details are not configured',
    AZURE_SERVICE_BUS_CONNECTION_FETCH_FAILED:
      'Azure service bus connection configuration details are not configured',
    FAILED_TO_ADD_TO_QUEUE: `Failed to add the business events response to status queue`,
    EMPTY_RESPONSE: 'Received empty response from d365',
  },
  EXECUTION_STATUS: {
    SUCCEEDED: 'Succeeded',
    PARTIALLY_SUCCEEDED: 'PartiallySucceeded',
    FAILED: 'Failed',
    OK: 'OK',
    ERROR: 'Error',
    COMPLETED: 'Completed',
    INPROGRESS: 'InProgress',
    SUCCESS: 'Success',
    CONFIRMED: 'Confirmed',
    NOTSTARTED: 'NotStarted',
    TITLE_CASE_CONFIRM: 'Confirm',
    CREATED: 'Created',
    TITLE_CASE_COMPLETE: 'Complete',
    CONFIRM: 'confirm',
    COMPLETE: 'complete',
  },
  DMF_TYPE: {
    PARENT_LEVEL: 'ParentLevel',
    CONFIRM: 'confirm',
    COMPLETE: 'complete',
  },
  COSMOSDB: {
    COSMOSDB_CONNECTION_FAILED: 'Cosmos DB connection failed',
    COSMOSDB_INITIALIZATION_FAILED: 'Cosmos DB Initialization failed',
    COSMOSDB_CONTAINER_NOT_FOUND: 'Cosmos DB Container is undefined',
    COSMOS_FETCH_NOT_FOUND: 'Data has not been found from Cosmos DB',
    COSMOSDB_SUCCESS: 'ExecutionId is received & stored in cosmos DB successfully',
    COSMOSDB_SUCCESS_JOURNAL: 'JournalId is received & stored in cosmos DB successfully',
    COSMOS_INSERTION_SUCCESS: 'Data has been inserted into Cosmos DB',
    COSMOS_FETCH: 'Ready to fetch data from Cosmos DB',
    COSMOS_FETCH_SUCCESS: 'Data has been fetched from Cosmos DB',
    COSMOS_UPDATE: 'Ready to update data in Cosmos DB',
    COSMOSDB_UPDATE_SUCCESS: 'CosmosDB is updated successfully',
    COSMOSDB_UPDATE_FAILED: 'Error occured while updating data in Cosmos DB',
    COSMOSDB_CONFIGURATION_FETCH_FAILED: 'Error occured while fetching cosmos DB configuration',
    FAILED_TO_FETCH_ITEMNO: 'Failed to fetch itemNo value from task',
    FAILED_TO_FETCH_ITEMLIST: 'Failed to fetch itemList from cosmosDB',
  },
  DMF_CLIENT: {
    DMF_FAILED: 'Error occured while calling dmfDataManager apis',
    UPLOAD_PACKAGE_FAILED: 'Error occured while uploading package in BlobUrl',
    XML_DATA_WRITE_FAILED: 'Error occurred while writing to XML data',
    XML_DATA_WRITE_SUCCESS: 'Successfully writing to XML data',
    BLOB_URL_FETCH_FAILED: 'Error occurred while fetching blob url',
    XML_DATA_READ_FAILED: 'Error occurred while reading and parsing XML data',
    COPY_DIRECTORY_FAILED: 'Error occurred while copying directory files',
    ZIP_FAILED: 'Error occurred while zipping the folder',
    REMOVE_DIRECTORY_FAILED: 'Error occurred while removing the folder',
    IMPORT_PACKAGE: 'Ready to import package url to D365 to fetch executionId',
    IMPORT_PACKAGE_FAILED: 'Error occurred while fetching the executionId',
    UPLOAD_PACKAGE: 'Ready to upload the package in blob',
    UPLOAD_PACKAGE_SUCCESS: 'Package uploaded in blob successfully',
    ZIP_SUCCESS: 'Zip operation successful',
    FETCH_EXECUTION_ID: 'Received the executionId from D365',
  },
  ADHOC_PRODUCTION_PLAN_ACTION: {
    CONFIRM: 'Confirm',
    COMPLETE: 'Complete',
  },
  BUSINESS_EVENTS_CONSTANTS: {
    ITEM_CONFIG: {
      itemList: 'itemList',
      nextDayProdItemList: 'nextDayProdItemList',
      freezerItemList: 'freezerItemList',
    },
    POSSIBLE_ITEM_LISTS: ['itemList', 'ItemList', 'backUpItemList', 'freezerItemList'],
  },
  SUBSCRIPTION_CHANNEL_DEFAULT_VALUE: 'unknown',
  FREEZER_ITEM_STATUS: {
    NO: 'No',
  },
  ALL_ADHOC_PICKLIST_COMMON_STATUS: {
    CREATED: 'Created',
    SUBMITTED: 'Submitted',
    POSTED: 'Posted',
    APPROVED: 'Approved',
    YES: 'Yes',
  },
  APPROVE_PICK_LIST_BAKERY: {
    APPROVED: 'Approved',
    IS_ADHOC_RECORD_YES: 'YES',
  },
  DAILY_PRODUCTION_ACTION: {
    CONFIRM: 'Confirm',
    COMPLETE: 'Complete',
  },
};

export default MESSAGES;
