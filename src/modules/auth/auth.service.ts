import { Injectable } from '@nestjs/common';
import { SendOtpDto } from './dto/send-otp.dto.js';
import { EmailService } from '../../common/email/email.service.js';

@Injectable()
export class AuthService {
    constructor(private emailService : EmailService){}
    async sendOtp(payload : SendOtpDto){
    let generateOtp = Math.floor(Math.random() * 100000)
    this.emailService.sendEmail(payload.email,generateOtp)

    return {
        success : true,
        message : `Send otp to this ${payload.email}`
    }
    }

}
