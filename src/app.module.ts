import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { createObserveModule } from '@nestjs/observe';
import { EmailModule } from './common/email/email.module.js';
import { CentersModule } from './modules/centers/centers.module.js';
import { CreatorsModule } from './modules/creators/creators.module.js';
import { PrismaModule } from './core/database/prisma.module.js';
import { AuthModule } from './modules/auth/auth.module.js';
import { RedisModule } from './common/redis/redis.module.js';
import { SeederModule } from './seed/seeder.module.js';
import { BranchesModule } from './modules/branches/branches.module.js';
import { CoursesModule } from './modules/courses/courses.module.js';
import { RoomsModule } from './module/rooms/rooms.module.js';
import { TeachersModule } from './modules/teachers/teachers.module.js';
import { AdminsModule } from './modules/admins/admins.module.js';
import { GroupsModule } from './modules/groups/groups.module.js';

export const { ObserveModule, ObserveInstrument } = createObserveModule();

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    AuthModule,
    PrismaModule,
    EmailModule,
    CentersModule,
    CreatorsModule,
    RedisModule,
    SeederModule,
    BranchesModule,
    CoursesModule,
    RoomsModule,
    TeachersModule,
    AdminsModule,
    GroupsModule
  ],
})
export class AppModule {}
