import {app} from '@azure/functions';
import config from '../../config/config.js';
import handleQueueMessage from '../common/messageHandler.js';
import QUEUE_TRIGGER_FUNCTION_NAMES from '../../constants/azureFunctionConstant.js';

const ASB_CONFIG = config.ASB_CONFIG;
/**
 * Azure service bus queue trigger function.
 * @author Aman Bhardwaj <c_amanbhardwaj@costco.com>
 * @description Function app picks the message and pass it to executeService function.
 * @param {string} name - startOfDayProductionPlanServiceDeli.
 * @param {ServiceBusQueueFunctionOptions} options - Configuration options describing the inputs, outputs, and handler for this function.
 */
app.serviceBusQueue(QUEUE_TRIGGER_FUNCTION_NAMES.SERVICE_DELI_START_OF_DAY_PRODUCTION_PLAN, {
  connection: ASB_CONFIG.CONNECTION_NAME,
  queueName: ASB_CONFIG.QUEUE_NAMES.ASB_STARTOFDAYPRODUCTIONPLAN_SERVICEDELI,
  handler: async (message, context) => {
    await handleQueueMessage(message, context);
  },
});
