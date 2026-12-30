import { handler } from '../src';
import Integration from '../src/core/integration';
import * as thSdk from '@tunnelhub/sdk';

jest.mock('../src/core/integration');
jest.mock('@tunnelhub/sdk');

const mockedSdk = jest.mocked(thSdk);

describe('index text', () => {
  mockedSdk.AutomationExecution.executeAutomation.mockImplementation(jest.fn());

  test('repassa a evidência da execução ao finalizar', async () => {
    const measurementEvidence = { data: 'dados', signature: 'assinatura' };
    mockedSdk.AutomationExecution.executeAutomation.mockImplementationOnce(jest.fn().mockResolvedValue({ measurementEvidence }));
    await expect(handler({}, {})).resolves.toMatchObject({ statusCode: 200, measurementEvidence });
  });

  test('preserva o erro com evidência apenas no protocolo de falha B5', async () => {
    const measurementEvidence = { data: 'dados', signature: 'assinatura' };
    const error = Object.assign(new Error('falha'), { name: 'B5ProcessingError', measurementEvidence });
    mockedSdk.AutomationExecution.executeAutomation.mockRejectedValueOnce(error).mockRejectedValueOnce(error);
    await expect(handler({}, {})).rejects.toBe(error);
    await expect(handler({ measurement: { failureEvidence: true } }, {})).resolves.toEqual({
      statusCode: 500, body: 'falha', b5ProcessingFailed: true, measurementEvidence,
    });
  });

  test('success test', async () => {
    const hasAnyErrorsSpy = jest.spyOn(Integration.prototype as any, 'hasAnyErrors');
    hasAnyErrorsSpy.mockImplementationOnce(jest.fn(() => false));

    await expect(handler({}, {})).resolves.not.toThrow();
    expect(hasAnyErrorsSpy).toBeCalled();
  });

  test('error test', async () => {
    const hasAnyErrorsSpy = jest.spyOn(Integration.prototype as any, 'hasAnyErrors');
    hasAnyErrorsSpy.mockImplementationOnce(jest.fn(() => true));

    await expect(handler({}, {})).rejects.toThrow();
    expect(hasAnyErrorsSpy).toBeCalled();
  });

});