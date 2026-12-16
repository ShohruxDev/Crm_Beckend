import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { createObserveModule } from '@nestjs/observe';
import { EmailModule } from './common/email/email.module.js';
import { CentersModule } from './modules/centers/centers.module.js';
import { CreatorsModule } from './modules/creators/creators.module.js';
import { PrismaModule } from './core/database/prisma.module.js';
import { AuthModule } from './modules/auth/auth.module.js';
import { RedisModule } from './common/redis/redis.module.js';

export const { ObserveModule, ObserveInstrument } = createObserveModule();

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    EmailModule,
    CentersModule,
    CreatorsModule,
    AuthModule,
    RedisModule
  ],
})
export class AppModule {}
