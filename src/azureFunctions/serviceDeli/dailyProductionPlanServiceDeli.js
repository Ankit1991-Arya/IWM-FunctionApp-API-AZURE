import {app} from '@azure/functions';
import config from '../../config/config.js';
import handleQueueMessage from '../common/messageHandler.js';
import QUEUE_TRIGGER_FUNCTION_NAMES from '../../constants/azureFunctionConstant.js';
const ASB_CONFIG = config.ASB_CONFIG;
/**
 * Azure service bus queue trigger function.
 * @author B Govinda Narendra <c_bnarendra@costco.com>
 * @description Function app picks the message and pass it to executeService function.
 * @param {string} name - dailyProductionPlanServiceDeli.
 * @param {ServiceBusQueueFunctionOptions} options - Configuration options describing the inputs, outputs, and handler for this function.
 */
app.serviceBusQueue(QUEUE_TRIGGER_FUNCTION_NAMES.SERVICEDELI_DAILY_PRODUCTION_PLAN, {
  connection: ASB_CONFIG.CONNECTION_NAME,
  queueName: ASB_CONFIG.QUEUE_NAMES.ASB_DAILY_PRODUCTION_PLAN_SERVICEDELI,
  handler: async (message, context) => {
    message.isExecutionIdAtItemLevel = true;
    await handleQueueMessage(message, context);
  },
});
