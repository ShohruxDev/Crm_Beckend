import { DocumentBuilder } from "@nestjs/swagger";

 export const config = new DocumentBuilder()
    .setTitle('Crm N6')
    .addBearerAuth()
    .build();