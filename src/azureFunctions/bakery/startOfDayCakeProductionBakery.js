import {app} from '@azure/functions';
import config from '../../config/config.js';
import handleQueueMessage from '../common/messageHandler.js';
import QUEUE_TRIGGER_FUNCTION_NAMES from '../../constants/azureFunctionConstant.js';

/**
 * Azure service bus queue trigger function.
 * @author Fathima S <c_fs@costco.com>
 * @description Function app picks the message and pass it to executeService function.
 * @param {string} name - startOfDayCakeProductionBakery.
 * @param {ServiceBusQueueFunctionOptions} options - Configuration options describing the inputs, outputs, and handler for this function.
 */
const ASB_CONFIG = config.ASB_CONFIG;
app.serviceBusQueue(QUEUE_TRIGGER_FUNCTION_NAMES.BAKERY_SOD_CAKE_PRODUCTION, {
  connection: ASB_CONFIG.CONNECTION_NAME,
  queueName: ASB_CONFIG.QUEUE_NAMES.ASB_STARTOFDAYCAKEPRODUCTION_BAKERY,
  handler: (message, context) => {
    handleQueueMessage(message, context);
  },
});
