import { HttpErrorResponse } from '@angular/common/http';
import type { TranslatableText } from '../Language_Translation/texts/app-texts.model';
import { UnexpectedBackendResponseError } from './convert-backend-response';

export class EndpointNotDefinedError extends Error {}

// Shared, so that the screens can recognize this message and offer to change the key.
export const describeRejectedApiKey: TranslatableText = ({ errors }) => errors.apiKeyRejected;

export function describeApiErrorForUser(eReceived: unknown): TranslatableText {
  if (eReceived instanceof EndpointNotDefinedError)
    return ({ errors }) => errors.endpointNotDefined;
  if (eReceived instanceof UnexpectedBackendResponseError) {
    return (oTexts) => oTexts.errors.unexpectedResponse(eReceived.describeDetail(oTexts));
  }
  if (!(eReceived instanceof HttpErrorResponse)) return ({ errors }) => errors.unexpectedAppError;
  if (isBackendUnreachable(eReceived)) return ({ errors }) => errors.backendUnreachable;

  switch (eReceived.status) {
    case 200:
      return ({ errors }) => errors.notJson;
    case 400:
      return ({ errors }) => errors.missingParameters;
    case 401:
    case 403:
      return describeRejectedApiKey;
    case 404:
      return ({ errors }) => errors.notFound;
    case 429:
      return ({ errors }) => errors.rateLimited;
    case 502:
      return ({ errors }) => errors.riotUnreachable;
    default:
      return ({ errors }) => errors.otherStatus(eReceived.status);
  }
}

// When the backend is off, the development proxy answers with a 5xx and an empty body.
// Every real backend error carries a JSON body.
function isBackendUnreachable(eResponse: HttpErrorResponse): boolean {
  return eResponse.status === 0 || (eResponse.status >= 500 && !eResponse.error);
}
