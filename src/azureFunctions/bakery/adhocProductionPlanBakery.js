import {app} from '@azure/functions';
import config from '../../config/config.js';
import handleQueueMessage from '../common/messageHandler.js';
import QUEUE_TRIGGER_FUNCTION_NAMES from '../../constants/azureFunctionConstant.js';
const ASB_CONFIG = config.ASB_CONFIG;
/**
 * Azure service bus queue trigger function.
 * @author B Govinda Narendra <c_bnarendra@costco.com>
 * @description Function app picks the message and pass it to executeService function.
 * @param {string} name - adhocProductionPlanBakery.
 * @param {ServiceBusQueueFunctionOptions} options - Configuration options describing the inputs, outputs, and handler for this function.
 */
app.serviceBusQueue(QUEUE_TRIGGER_FUNCTION_NAMES.BAKERY_UPDATEADHOCPRODUCTION, {
  connection: ASB_CONFIG.CONNECTION_NAME,
  queueName: ASB_CONFIG.QUEUE_NAMES.ASB_ADHOC_PRODUCTION_BAKERY,
  handler: async (message, context) => {
    message.data.uniqueId = message.inputParams.uniqueId;
    message.isExecutionIdAtItemLevel = true;
    await handleQueueMessage(message, context);
  },
});
