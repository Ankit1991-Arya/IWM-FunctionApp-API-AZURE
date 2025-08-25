import {app} from '@azure/functions';
import config from '../../config/config.js';
import handleQueueMessage from '../common/messageHandler.js';
import QUEUE_TRIGGER_FUNCTION_NAMES from '../../constants/azureFunctionConstant.js';

const ASB_CONFIG = config.ASB_CONFIG;
/**
 * Azure service bus queue trigger function.
 * @author Aman Bhardwaj <c_amanbhardwaj@costco.com>
 * @description Function app picks the message and pass it to executeService function.
 * @param {string} name - dailyProductionPlanBakery.
 * @param {ServiceBusQueueFunctionOptions} options - Configuration options describing the inputs, outputs, and handler for this function.
 */

app.serviceBusQueue(QUEUE_TRIGGER_FUNCTION_NAMES.BAKERY_DAILY_PRODUCTION_PLAN, {
  connection: ASB_CONFIG.CONNECTION_NAME,
  queueName: ASB_CONFIG.QUEUE_NAMES.ASB_DAILYPRODUCTIONPLAN_BAKERY,
  handler: async (message, context) => {
    const key = Object.keys(message.data.itemDetails);
    const pullKey = key.length > 0 ? key[0].toUpperCase() : `${key[0]}`;
    message.isProductionPlan = true;
    message.pullType = pullKey;
    await handleQueueMessage(message, context);
  },
});
