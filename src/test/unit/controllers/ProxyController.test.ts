import { Response } from 'express';

import ProxyController, { oldFrontendProxy } from '../../../main/controllers/ProxyController';
import { FactRequest } from '../../../main/interfaces/FactRequest';

describe('ProxyController', () => {
  const upstreamRequest = jest.spyOn(oldFrontendProxy, 'request');
  const controller = new ProxyController();
  const req = {
    originalUrl: '/v2/proxy/search/postcode/SW1A%201AA/serviceArea/divorce?name=A%26B&filter=one&filter=two',
    method: 'GET',
  } as FactRequest;

  const response = () => {
    const res = {
      setHeader: jest.fn(),
      status: jest.fn().mockReturnThis(),
      send: jest.fn(),
      sendStatus: jest.fn(),
    };
    return { res, expressResponse: res as unknown as Response };
  };

  beforeEach(() => {
    upstreamRequest.mockReset();
  });

  afterAll(() => {
    upstreamRequest.mockRestore();
  });

  test.each([200, 404, 503])('preserves the upstream %s status, raw body and relevant headers', async status => {
    const body = Buffer.from('{ "legacy": true }');
    const headers = {
      'content-type': 'application/json',
      'content-language': 'cy',
      location: '/legacy-target',
      'retry-after': '60',
      'set-cookie': 'legacy-session=private',
      'content-length': '999',
    };
    upstreamRequest.mockResolvedValue({ status, data: body, headers });
    const { res, expressResponse } = response();

    await controller.render(req, expressResponse);

    expect(upstreamRequest).toHaveBeenCalledWith({ url: req.originalUrl, method: 'GET' });
    expect(res.status).toHaveBeenCalledWith(status);
    expect(res.send).toHaveBeenCalledWith(body);
    expect(res.setHeader.mock.calls).toEqual([
      ['content-type', 'application/json'],
      ['content-language', 'cy'],
      ['location', '/legacy-target'],
      ['retry-after', '60'],
    ]);
    expect(res.sendStatus).not.toHaveBeenCalled();
  });

  test('forwards HEAD and handles responses without optional headers', async () => {
    upstreamRequest.mockResolvedValue({ status: 204, data: Buffer.alloc(0), headers: {} });
    const { res, expressResponse } = response();

    await controller.render({ ...req, method: 'HEAD' } as FactRequest, expressResponse);

    expect(upstreamRequest).toHaveBeenCalledWith({ url: req.originalUrl, method: 'HEAD' });
    expect(res.status).toHaveBeenCalledWith(204);
    expect(res.setHeader).not.toHaveBeenCalled();
    expect(res.send).toHaveBeenCalledWith(Buffer.alloc(0));
  });

  test.each(['ECONNREFUSED', 'ECONNABORTED'])('returns 502 when the upstream request fails with %s', async code => {
    upstreamRequest.mockRejectedValue(Object.assign(new Error('Upstream unavailable'), { code }));
    const { res, expressResponse } = response();

    await controller.render(req, expressResponse);

    expect(res.sendStatus).toHaveBeenCalledWith(502);
    expect(res.send).not.toHaveBeenCalled();
  });

  test('returns upstream errors and redirects without Axios rejecting or following them', () => {
    expect(oldFrontendProxy.defaults.validateStatus?.(404)).toBe(true);
    expect(oldFrontendProxy.defaults.validateStatus?.(503)).toBe(true);
    expect(oldFrontendProxy.defaults.maxRedirects).toBe(0);
    expect(oldFrontendProxy.defaults.responseType).toBe('arraybuffer');
    expect(oldFrontendProxy.defaults.timeout).toBe(20000);
  });
});
