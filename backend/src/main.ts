import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { ValidationPipe } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  const config = new DocumentBuilder()
    .setTitle('Inventory API')
    .setDescription('Search and Filter APIs')
    .setVersion('1.0')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, document);

  // Enable CORS for Next.js frontend
  app.enableCors({
    origin: '*',
    methods: ['GET,HEAD,PUT,PATCH,POST,DELETE'],
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,        
      transform: true,        
      forbidNonWhitelisted: true,
    }),
  );

  const port = process.env.PORT || 4000;
  await app.listen(port);
  console.log(`🚀 Zeerostock API running on http://localhost:${port}`);
  console.log(`   GET /search?q=&category=&minPrice=&maxPrice=`);
  console.log(`   GET /categories`);
  console.log(`   POST /supplier`);
  console.log(`   POST /inventory`);
  console.log(`   GET /inventory`);

}

bootstrap();
