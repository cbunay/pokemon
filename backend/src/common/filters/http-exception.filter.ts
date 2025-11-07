import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { Request, Response } from 'express';

type HttpExceptionResponse =
  | string
  | {
    message?: string | string[];
    statusCode?: number;
    [key: string]: unknown;
  };

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const context = host.switchToHttp();
    const response = context.getResponse<Response>();
    const request = context.getRequest<Request>();

    const { statusCode, message } = this.resolveExceptionPayload(exception);

    response.status(statusCode).json({
      statusCode,
      message,
      timestamp: new Date().toISOString(),
      path: request?.url ?? '',
    });
  }

  private resolveExceptionPayload(exception: unknown) {
    if (exception instanceof HttpException) {
      const statusCode = exception.getStatus();
      const response = exception.getResponse() as HttpExceptionResponse;
      const message = this.normalizeMessage(
        typeof response === 'string' ? response : response?.message,
      );

      return {
        statusCode,
        message,
      };
    }

    const fallbackMessage = exception instanceof Error ? exception.message : 'Internal server error';

    return {
      statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      message: this.normalizeMessage(fallbackMessage),
    };
  }

  private normalizeMessage(message: string | string[] | undefined) {
    if (Array.isArray(message)) {
      return message.join(', ');
    }

    if (typeof message === 'string' && message.trim().length > 0) {
      return message;
    }

    return 'Internal server error';
  }
}

