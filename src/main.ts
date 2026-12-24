import { NestFactory } from '@nestjs/core';
import { AppModule, ObserveInstrument } from './app.module.js';
import { SwaggerModule } from '@nestjs/swagger';
import { config } from './common/./../config/swagger.js';
import { ValidationPipe } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    instrument: ObserveInstrument,
  });
   app.useGlobalPipes(new ValidationPipe({
    whitelist:true,
    transform:true
   }))
  const documentFactory = () => SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('swagger', app, documentFactory,{
    swaggerOptions:{
      persistAuthorization:true
    }
  });
  await app.listen(process.env.PORT ?? 3000);
}
await bootstrap();
