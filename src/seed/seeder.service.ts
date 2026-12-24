
import { Injectable, Logger, OnModuleInit } from "@nestjs/common";
import { PrismaService } from "../core/database/prisma.service.js";
import argon from "argon2";

@Injectable()
export class SeederService implements OnModuleInit {
    constructor(private prisma: PrismaService) {}

    async onModuleInit() {
        const existCenter = await this.prisma.center.findFirst({
            where: {
                name: "Demo"
            },
            select: {
                id: true
            }
        });

        const center = existCenter ?? await this.prisma.center.create({
            data: {
                name: "Demo"
            },
            select: {
                id: true
            }
        });

        const existBranch = await this.prisma.branch.findFirst({
            where: {
                phone: "+998945985716"
            },
            select: {
                id: true
            }
        });

        const branch = existBranch ?? await this.prisma.branch.create({
            data: {
                name: "Demo branch",
                phone: "+998945985716",
                address: "demo street",
                center_id: center.id
            },
            select: {
                id: true
            }
        });

        const existUser = await this.prisma.user.findFirst({
            where: {
                phone: "+998975661099"
            }
        });

        if (existUser) {
            Logger.log("Superadmin already exist");
        } else {
            await this.prisma.user.create({
                data: {
                    fullname: "Abduxoshim",
                    phone: "+998975661099",
                    email: "abdukhoshim99@gmail.com",
                    branch_id: branch.id,
                    birth_date: new Date("2003-10-23"),
                    role: "superadmin",
                    gender: "male",
                    password: await argon.hash("Benazir99!")
                }
            });

            Logger.log("✅ Superadmin created!");
        }
    }
}
