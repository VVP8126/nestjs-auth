import { DocumentBuilder } from '@nestjs/swagger';

export function getSwaggerConfig() {
  return new DocumentBuilder()
    .setTitle('Nest Auth API')
    .setDescription('API documentation')
    .setVersion('1.0.0')
    .setContact('Some team', 'www.site.com', 'mymail@mail.com')
    .build();
}
