import { AutomationExecution } from '@tunnelhub/sdk';
import { ProxyResult } from 'aws-lambda';
import Integration from './core/integration';

/**
 * This is our entry point for start automation executing.
 * You can personalize the success and error messages according your needs
 * It is mandatory execute the AutomationExecution.executeAutomation method
 *
 * @param event
 * @param context
 */
export const handler = async (event: any, context: any): Promise<ProxyResult & { measurementEvidence?: unknown; b5ProcessingFailed?: boolean }> => {
  const execution = new Integration(event, context);
  let result: unknown;
  try {
    result = await AutomationExecution.executeAutomation(execution,
      'Automation executed with no errors!',
      'Error!',
    );
  } catch (error) {
    if (event.measurement?.failureEvidence === true && error instanceof Error &&
        error.name === 'B5ProcessingError' && 'measurementEvidence' in error) {
      return {
        statusCode: 500,
        body: error.message,
        b5ProcessingFailed: true,
        measurementEvidence: error.measurementEvidence,
      };
    }
    throw error;
  }

  if (execution.hasAnyErrors()) {
    throw Error('Error!');
  }
  return {
    ...(result && typeof result === 'object' && 'measurementEvidence' in result
      ? { measurementEvidence: result.measurementEvidence } : {}),
    statusCode: 200,
    body: 'Automation executed with no errors!',
  };
};
