import { ClassSerializerInterceptor, ValidationPipe } from '@nestjs/common';
import { NestFactory, Reflector } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';

export function configureApp(app: {
  useGlobalPipes: (...pipes: unknown[]) => unknown;
  useGlobalFilters: (...filters: unknown[]) => unknown;
  useGlobalInterceptors: (...interceptors: unknown[]) => unknown;
  enableCors: (...args: unknown[]) => unknown;
  get: <TInput = any, TResult = TInput>(typeOrToken: TInput) => TResult;
}) {
  const reflector = app.get(Reflector);

  app.enableCors({
    origin: ['http://localhost:3001'],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: { enableImplicitConversion: true },
    }),
  );

  app.useGlobalFilters(new HttpExceptionFilter());
  app.useGlobalInterceptors(new ClassSerializerInterceptor(reflector));
}

export async function bootstrap() {
  const app = await NestFactory.create(AppModule, { bufferLogs: true });
  configureApp(app);

  const swaggerConfig = new DocumentBuilder()
    .setTitle('Pokémon API Proxy')
    .setDescription('JWT-protected proxy over PokéAPI for local development demos')
    .setVersion('1.0')
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        description: 'Enter the JWT obtained from POST /auth/login',
      },
      'bearer',
    )
    .build();

  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('api', app, document, {
    swaggerOptions: {
      persistAuthorization: true,
    },
  });

  const port = Number(process.env.PORT ?? 3000);
  await app.listen(port);
}

export function run() {
  if (process.env.NODE_ENV !== 'test') {
    void bootstrap();
  }
}

run();
