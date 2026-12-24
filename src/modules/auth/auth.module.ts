import { Module } from '@nestjs/common';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';
import { EmailService } from '../../common/email/email.service.js';
import { JwtModule } from '@nestjs/jwt';

@Module({
  imports:[
    JwtModule.register({
      global:true,
      secret:process.env.JWT_SECRET,
      signOptions:{
        expiresIn:"30m"
      }
    })
  ],
  controllers: [AuthController],
  providers: [AuthService,EmailService]
})
export class AuthModule {}
