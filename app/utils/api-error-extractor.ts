import type { NuxtError } from '#app';
import { FetchError } from 'ofetch';

interface IErrorExtractorType {
  type: BannerType;
  code: string;
  msg: string;
}

export const responseErrorExtrator = (errorObjet: unknown): IErrorExtractorType => {
  if (errorObjet instanceof FetchError) {
    const errorReponse = errorObjet.data as IApiSingleResponse<null>;
    const errCode =
      errorObjet?.statusCode?.toString() ?? errorReponse?.error?.code.toString() ?? 'ERROR';

    const errMsg = errorReponse?.error?.message ?? errorObjet?.statusMessage ?? 'Unknow error!';

    switch (errCode) {
      case '400':
      case '401':
      case '404':
      case '405':
      case '409':
      case '429':
        return { type: 'error', code: errCode, msg: errMsg };

      case '403':
        return { type: 'ban', code: errCode, msg: errMsg };

      case '500':
      case '502':
      case '503':
      case '504':
        return { type: 'error', code: errCode, msg: errMsg };

      default:
        return {
          type: 'error',
          code: 'ERROR',
          msg: 'Uncatched error or connection refused, Please check!',
        };
    }
  } else if (errorObjet instanceof Error) {
    const statusCode = (errorObjet as any).statusCode;
    const status = (errorObjet as any).status;

    return { type: 'error', code: statusCode ?? status ?? 'Error', msg: errorObjet.message };
  } else {
    return { type: 'error', code: 'ERROR', msg: 'Anonymous Error, Please check!' };
  }
};

export const responseNuxtErrorExtrator = (
  errorObject: NuxtError<IApiSingleResponse<null>>,
): IErrorExtractorType => {
  const errCode = String(errorObject.statusCode ?? errorObject.data?.error?.code ?? 'ERROR');

  const errMsg =
    errorObject.data?.error?.message ??
    errorObject.statusMessage ??
    errorObject.message ??
    'Unknown error!';

  switch (errCode) {
    case '400':
    case '401':
    case '404':
    case '405':
    case '409':
    case '429':
      return { type: 'error', code: errCode, msg: errMsg };

    case '403':
      return { type: 'ban', code: errCode, msg: errMsg };

    case '500':
    case '502':
    case '503':
    case '504':
      return { type: 'error', code: errCode, msg: errMsg };

    default:
      return {
        type: 'error',
        code: errCode,
        msg: errMsg,
      };
  }
};
