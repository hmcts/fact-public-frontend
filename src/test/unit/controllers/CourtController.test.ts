import { HttpStatusCode } from 'axios';
import { Response } from 'express';

import CourtController from '../../../main/controllers/CourtController';
import { FactRequest } from '../../../main/interfaces/FactRequest';
import { DataApiRequests } from '../../../main/requests/DataApiRequests';
import { Court } from '../../../main/schemas/courtSchema';
import { CourtService, CourtViewModel } from '../../../main/services/CourtService';
import { badResponseDataApiError, notFoundDataApiError } from '../mocks/dataApiError';
import { mockRequest } from '../mocks/mockRequest';

const injectedDataApiMock = {
  getCourtDetails: jest.fn(),
  getServiceCentreDetails: jest.fn(),
};
const injectedCourtServiceMock = { formatData: jest.fn() };

const getMocks = () => {
  return {
    dataApiMock: injectedDataApiMock,
    courtServiceMock: injectedCourtServiceMock,
  };
};

const buildController = () =>
  new CourtController(
    injectedDataApiMock as unknown as DataApiRequests,
    injectedCourtServiceMock as unknown as CourtService
  );

const buildCourt = (overrides: Partial<Court> = {}): Court => ({
  id: '1',
  name: 'Test Court',
  slug: 'test-court',
  open: true,
  warningNotice: null,
  warningNoticeCy: null,
  lastUpdatedAt: '2024-01-01T00:00:00.000Z',
  openOnCath: null,
  mrdId: null,
  region: { name: 'Region', country: 'Country' },
  courtDxCodes: [],
  courtCodes: [],
  courtFaxNumbers: [],
  courtAddresses: [],
  courtOpeningHours: [],
  courtCounterServiceOpeningHours: [],
  courtContactDetails: [],
  courtTranslations: [],
  courtAccessibilityOptions: [],
  courtFacilities: [],
  courtProfessionalInformation: [],
  courtAreasOfLaw: [],
  courtPhotos: [],
  ...overrides,
});

describe('CourtController', () => {
  beforeEach(() => {
    const { dataApiMock, courtServiceMock } = getMocks();
    dataApiMock.getCourtDetails.mockReset();
    dataApiMock.getServiceCentreDetails.mockReset();
    courtServiceMock.formatData.mockReset();
  });

  describe('get', () => {
    test('renders not-found on 404', async () => {
      const controller = buildController();
      const req = mockRequest({ 'not-found': { heading: 'Not found' } });
      req.params.slug = 'missing-court';
      const res = {
        status: jest.fn().mockReturnThis(),
        render: jest.fn(),
      } as unknown as Response;

      const { dataApiMock } = getMocks();
      dataApiMock.getCourtDetails.mockResolvedValue(notFoundDataApiError);
      dataApiMock.getServiceCentreDetails.mockResolvedValue(notFoundDataApiError);

      await controller.get(req, res);

      expect(dataApiMock.getCourtDetails).toHaveBeenCalledWith('missing-court');
      expect(dataApiMock.getServiceCentreDetails).toHaveBeenCalledWith('missing-court');
      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.render).toHaveBeenCalledWith('not-found', { heading: 'Not found' });
    });

    test('redirects to service centre when court is not found but service centre exists', async () => {
      const controller = buildController();
      const req = mockRequest({});
      req.params.slug = 'test-service-centre';
      req.originalUrl = '/courts/test-service-centre';
      const res = {
        status: jest.fn().mockReturnThis(),
        render: jest.fn(),
        redirect: jest.fn(),
      } as unknown as Response;

      const { dataApiMock } = getMocks();
      dataApiMock.getCourtDetails.mockResolvedValue(notFoundDataApiError);
      dataApiMock.getServiceCentreDetails.mockResolvedValue({
        id: '1',
        name: 'Test Service Centre',
        slug: 'test-service-centre',
        open: true,
      });

      await controller.get(req, res);

      expect(dataApiMock.getCourtDetails).toHaveBeenCalledWith('test-service-centre');
      expect(dataApiMock.getServiceCentreDetails).toHaveBeenCalledWith('test-service-centre');
      expect(res.redirect).toHaveBeenCalledWith(301, '/service-centres/test-service-centre');
      expect(res.render).not.toHaveBeenCalled();
    });

    test('renders the error page without formatting a non-404 API failure as a court', async () => {
      const controller = buildController();
      const req = mockRequest({ error: { h1: 'Something went wrong' } });
      req.params.slug = 'errored-court';
      const res = {
        status: jest.fn().mockReturnThis(),
        render: jest.fn(),
      } as unknown as Response;

      const { dataApiMock, courtServiceMock } = getMocks();
      dataApiMock.getCourtDetails.mockResolvedValue(badResponseDataApiError);

      await controller.get(req, res);

      expect(res.status).toHaveBeenCalledWith(HttpStatusCode.BadGateway);
      expect(res.render).toHaveBeenCalledWith('error', { h1: 'Something went wrong' });
      expect(courtServiceMock.formatData).not.toHaveBeenCalled();
      expect(dataApiMock.getServiceCentreDetails).not.toHaveBeenCalled();
    });

    test('renders court-closed with interpolated title when court is closed', async () => {
      const controller = buildController();
      const req = mockRequest({
        'court-closed': { title: '{name} - Find a Court or Tribunal - GOV.UK', p1: 'Closed' },
      });
      req.params.slug = 'closed-court';
      const res = { render: jest.fn() } as unknown as Response;

      const closedCourt = buildCourt({ name: 'Closed Court', slug: 'closed-court', open: false });
      const viewModel = {
        ...closedCourt,
        openingHoursByType: [],
        enquiriesPhoneNumber: null,
        counterServices: [],
      } as CourtViewModel;
      const { dataApiMock, courtServiceMock } = getMocks();
      dataApiMock.getCourtDetails.mockResolvedValue(closedCourt);
      courtServiceMock.formatData.mockReturnValue(viewModel);

      await controller.get(req, res);

      expect(courtServiceMock.formatData).toHaveBeenCalledWith(closedCourt, 'en');
      expect(res.render).toHaveBeenCalledWith('court-closed', {
        title: 'Closed Court - Find a Court or Tribunal - GOV.UK',
        p1: 'Closed',
        name: 'Closed Court',
      });
    });

    test('renders court page when court is open', async () => {
      const controller = buildController();
      const req = mockRequest({
        court: { pageTitleSuffix: 'Find a Court or Tribunal - GOV.UK' },
      });
      req.params.slug = 'open-court';
      const res = { render: jest.fn() } as unknown as Response;

      const openCourt = buildCourt({ name: 'Open Court', slug: 'open-court', open: true });
      const viewModel = {
        ...openCourt,
        openingHoursByType: [],
        enquiriesPhoneNumber: null,
        counterServices: [],
      } as CourtViewModel;
      const { dataApiMock, courtServiceMock } = getMocks();
      dataApiMock.getCourtDetails.mockResolvedValue(openCourt);
      courtServiceMock.formatData.mockReturnValue(viewModel);

      await controller.get(req, res);

      expect(dataApiMock.getCourtDetails).toHaveBeenCalledWith('open-court');
      expect(courtServiceMock.formatData).toHaveBeenCalledWith(openCourt, 'en');
      expect(res.render).toHaveBeenCalledWith('court', {
        pageTitleSuffix: 'Find a Court or Tribunal - GOV.UK',
        court: viewModel,
      });
    });
  });

  describe('getJson', () => {
    test('returns court JSON when successful', async () => {
      const controller = buildController();
      const req = {
        params: { slug: 'test-court' },
      } as unknown as FactRequest;
      const res = {
        json: jest.fn(),
      } as unknown as Response;
      const court = buildCourt({ slug: 'test-court' });

      const { dataApiMock } = getMocks();
      dataApiMock.getCourtDetails.mockResolvedValue(court);

      await controller.getJson(req, res);

      expect(dataApiMock.getCourtDetails).toHaveBeenCalledWith('test-court');
      expect(res.json).toHaveBeenCalledWith(court);
    });

    test('returns the stable not-found envelope on the JSON route', async () => {
      const controller = buildController();
      const req = {
        params: { slug: 'unknown-court' },
        lng: 'en',
        i18n: {
          getDataByLanguage: jest.fn().mockReturnValue({ 'not-found': { heading: 'Not found JSON' } }),
        },
      } as unknown as FactRequest;
      const res = {
        status: jest.fn().mockReturnThis(),
        json: jest.fn(),
      } as unknown as Response;

      const { dataApiMock } = getMocks();
      dataApiMock.getCourtDetails.mockResolvedValue(notFoundDataApiError);

      await controller.getJson(req, res);

      expect(dataApiMock.getCourtDetails).toHaveBeenCalledWith('unknown-court');
      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({
        error: {
          code: 'NOT_FOUND',
          message: 'The requested resource was not found',
        },
      });
    });

    test('returns the stable dependency-failure envelope on the JSON route', async () => {
      const controller = buildController();
      const req = {
        params: { slug: 'errored-court' },
      } as unknown as FactRequest;
      const res = {
        status: jest.fn().mockReturnThis(),
        json: jest.fn(),
      } as unknown as Response;

      const { dataApiMock } = getMocks();
      dataApiMock.getCourtDetails.mockResolvedValue(badResponseDataApiError);

      await controller.getJson(req, res);

      expect(res.status).toHaveBeenCalledWith(HttpStatusCode.BadGateway);
      expect(res.json).toHaveBeenCalledWith({
        error: {
          code: 'DATA_API_BAD_RESPONSE',
          message: 'The Data API returned an invalid response',
        },
      });
    });
  });
});
