import axios from 'axios';

/**
 * Common method for all departments
 * @author Subramanyam <c_vsubramanyam@costco.com>
 * @description Makes axios call to d365 to get the execution errors for the given executionId
 * @param {any} accessToken - for the authorization in d365
 * @param {any} d365ExecutionId - to fetch API specific execution errors
 * @param {any} errorUrl - Url to make axios call
 * @returns {Promise<any>}
 */

export default async function getExecutionErrors(accessToken, d365ExecutionId, errorUrl) {
  const data = JSON.stringify({
    executionId: `${d365ExecutionId}`,
  });

  const config = {
    method: 'post',
    maxBodyLength: Infinity,
    url: errorUrl,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${accessToken}`,
    },
    data: data,
  };
  return (await axios.request(config))?.data?.value;
}
