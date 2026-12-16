import { Module } from "@nestjs/common";
import {MailerModule} from"@nestjs-modules/mailer"
import { join } from "path";
import {HandlebarsAdapter} from "@nestjs-modules/mailer/adapters/handlebars.adapter"
import { EmailService } from "./email.service.js";
@Module({
    imports:[
        MailerModule.forRoot({
            transport:{
                service:"gmail",
                auth:{
                    user:"abdukhoshim99@gmail.com",
                    pass:"wigryexrlecjdjvi"
                }        
            },
            defaults:{
                from:"N6 <abdukhoshim99@gmail.com>"
            },
            template:{
                dir: join(process.cwd(), "src", "templates"),
                adapter: new HandlebarsAdapter()
            }

        })
    ],
    providers:[EmailService]
})

export  class EmailModule{}