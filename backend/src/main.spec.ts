import { ClassSerializerInterceptor, ValidationPipe } from '@nestjs/common';
import { NestFactory, Reflector } from '@nestjs/core';
import { bootstrap, configureApp, run } from './main';
import { AppModule } from './app.module';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';

jest.mock('@nestjs/core', () => ({
  NestFactory: { create: jest.fn() },
  Reflector: jest.fn(),
}));

jest.mock('@nestjs/swagger', () => {
  const builderFactory = () => {
    const builder: any = {};
    builder.setTitle = jest.fn().mockImplementation(() => builder);
    builder.setDescription = jest.fn().mockImplementation(() => builder);
    builder.setVersion = jest.fn().mockImplementation(() => builder);
    builder.addBearerAuth = jest.fn().mockImplementation(() => builder);
    builder.build = jest.fn().mockReturnValue({ swagger: true });
    return builder;
  };

  const swaggerModule = {
    createDocument: jest.fn().mockReturnValue({ document: true }),
    setup: jest.fn(),
  };

  return {
    DocumentBuilder: jest.fn().mockImplementation(builderFactory),
    SwaggerModule: swaggerModule,
  };
});

const swaggerModuleMock = jest.requireMock('@nestjs/swagger').SwaggerModule as {
  createDocument: jest.Mock;
  setup: jest.Mock;
};

describe('bootstrap', () => {
  const mockApp = () => {
    const useGlobalPipes = jest.fn();
    const useGlobalFilters = jest.fn();
    const useGlobalInterceptors = jest.fn();
    const get = jest.fn();
    const listen = jest.fn().mockResolvedValue(undefined);
    const enableCors = jest.fn();

    return {
      useGlobalPipes,
      useGlobalFilters,
      useGlobalInterceptors,
      get,
      listen,
      enableCors,
    };
  };

  beforeEach(() => {
    jest.clearAllMocks();
    delete process.env.PORT;
    swaggerModuleMock.createDocument.mockClear();
    swaggerModuleMock.setup.mockClear();
  });

  it('configures the Nest application with global pipes, filters, interceptors, and prefix', async () => {
    const app = mockApp();
    const reflectorInstance = {} as Reflector;
    app.get.mockReturnValue(reflectorInstance);

    (NestFactory.create as jest.Mock).mockResolvedValue(app);

    await bootstrap();

    expect(NestFactory.create).toHaveBeenCalledWith(AppModule, { bufferLogs: true });

    const validationPipe = app.useGlobalPipes.mock.calls[0][0];
    expect(validationPipe).toBeInstanceOf(ValidationPipe);
    expect(validationPipe['validatorOptions']).toMatchObject({
      whitelist: true,
      forbidNonWhitelisted: true,
    });
    expect(validationPipe['isTransformEnabled']).toBe(true);
    expect(validationPipe['transformOptions']).toMatchObject({
      enableImplicitConversion: true,
    });

    expect(app.useGlobalFilters).toHaveBeenCalledWith(expect.any(HttpExceptionFilter));

    const interceptor = app.useGlobalInterceptors.mock.calls[0][0];
    expect(interceptor).toBeInstanceOf(ClassSerializerInterceptor);
    expect(app.get).toHaveBeenCalledWith(Reflector);
    expect(app.enableCors).toHaveBeenCalledWith(
      expect.objectContaining({
        origin: ['http://localhost:3001'],
        credentials: true,
      }),
    );

    expect(swaggerModuleMock.createDocument).toHaveBeenCalledWith(app, { swagger: true });
    expect(swaggerModuleMock.setup).toHaveBeenCalledWith(
      'api',
      app,
      { document: true },
      expect.objectContaining({ swaggerOptions: { persistAuthorization: true } }),
    );

    expect(app.listen).toHaveBeenCalledWith(3000);
  });

  it('respects configured port when provided', async () => {
    const app = mockApp();
    app.get.mockReturnValue({} as Reflector);
    (NestFactory.create as jest.Mock).mockResolvedValue(app);
    process.env.PORT = '4000';

    await bootstrap();

    expect(app.listen).toHaveBeenCalledWith(4000);
  });
});

describe('configureApp', () => {
  it('applies shared configuration to the provided app instance', () => {
    const app = {
      useGlobalPipes: jest.fn(),
      useGlobalFilters: jest.fn(),
      useGlobalInterceptors: jest.fn(),
      enableCors: jest.fn(),
      get: jest.fn().mockReturnValue({} as Reflector),
    };

    configureApp(app as any);

    expect(app.enableCors).toHaveBeenCalledWith(
      expect.objectContaining({
        origin: ['http://localhost:3001'],
        credentials: true,
      }),
    );
    expect(app.useGlobalPipes.mock.calls[0][0]).toBeInstanceOf(ValidationPipe);
    const validationPipe = app.useGlobalPipes.mock.calls[0][0] as ValidationPipe;
    expect(validationPipe['validatorOptions']).toMatchObject({
      whitelist: true,
      forbidNonWhitelisted: true,
    });
    expect(validationPipe['isTransformEnabled']).toBe(true);
    expect(validationPipe['transformOptions']).toMatchObject({
      enableImplicitConversion: true,
    });
    expect(app.useGlobalFilters.mock.calls[0][0]).toBeInstanceOf(HttpExceptionFilter);
    expect(app.useGlobalInterceptors.mock.calls[0][0]).toBeInstanceOf(ClassSerializerInterceptor);
  });
});

describe('run', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    process.env.NODE_ENV = 'test';
  });

  afterEach(() => {
    process.env.NODE_ENV = 'test';
  });

  it('invokes bootstrap when not running in test environment', async () => {
    const app = {
      useGlobalPipes: jest.fn(),
      useGlobalFilters: jest.fn(),
      useGlobalInterceptors: jest.fn(),
      enableCors: jest.fn(),
      get: jest.fn().mockReturnValue({} as Reflector),
      listen: jest.fn().mockResolvedValue(undefined),
    };

    (NestFactory.create as jest.Mock).mockResolvedValue(app);
    process.env.NODE_ENV = 'development';

    run();

    await new Promise((resolve) => setImmediate(resolve));

    expect(NestFactory.create).toHaveBeenCalledTimes(1);
    expect(app.enableCors).toHaveBeenCalledWith(
      expect.objectContaining({
        origin: ['http://localhost:3001'],
        credentials: true,
      }),
    );
    expect(app.listen).toHaveBeenCalledTimes(1);
  });

  it('does not invoke bootstrap when NODE_ENV is test', () => {
    process.env.NODE_ENV = 'test';

    run();

    expect(NestFactory.create).not.toHaveBeenCalled();
  });
});

