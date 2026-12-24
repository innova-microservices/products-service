import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { envs } from './config/envs.js';
import { Logger } from '@nestjs/common';

async function bootstrap() {

    const logger = new Logger('PRODUCTS SERVICE');

    const app = await NestFactory.createMicroservice<MicroserviceOptions>(
        AppModule,
        {
            transport: Transport.NATS,
            options: {
                servers: envs.natsServer,
                queue: 'products-service-queue',
                name: 'products-service'
            }
        }
    );

    await app.listen();

    logger.log(`Products service is listening on NATS server: ${envs.natsServer}`);
}
await bootstrap();
