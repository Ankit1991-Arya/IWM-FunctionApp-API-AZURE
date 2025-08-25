import {app} from '@azure/functions';
import {updateCosmosWithExecutionResponse} from '../../services/common/updateCosmosWithExecutionResponse.js';
import config from '../../config/config.js';

const ASB_CONFIG = config.ASB_CONFIG;

/**
 * Common method for all departments
 * @author Subramanyam <c_vsubramanyam@costco.com>
 * @description Triggered as soon as business even occurs and processes the
 * business event and update the comos with d365 response details
 * @param name — The name of the function. The name must be unique within your app
 * and will mostly be used for your own tracking purposes
 * @param options — Configuration options describing the inputs, outputs, and handler for this function
 * @returns {<void>}
 */
app.serviceBusTopic(ASB_CONFIG.ASB_TOPIC_CONFIG.SUBSCRIBE_PROCESS_BUSINESS_EVENTS, {
  connection: ASB_CONFIG.ASB_TOPIC_CONFIG.CONNECTION,
  topicName: ASB_CONFIG.ASB_TOPIC_CONFIG.TOPIC_NAME,
  subscriptionName: ASB_CONFIG.ASB_TOPIC_CONFIG.SUBSCRIPTION_NAME,
  handler: message => {
    updateCosmosWithExecutionResponse(message);
  },
});
