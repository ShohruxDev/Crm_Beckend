import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../core/database/prisma.service.js';
import { CreateRoomDto } from './dto/dto.js';
import { Roles, Status } from '../../../generated/prisma/enums.js';
import { NotFoundError } from 'rxjs';
import { UpdateRoomDto } from './dto/update.dto.js';

@Injectable()
export class RoomsService {
    constructor(private  prisma:PrismaService){}

    private async checkBranch(user:{branch_id:number,center_id:number,role:Roles}, branch_id:number): Promise<void> {

        const existBranch = await this.prisma.branch.findFirst({
            where: {
                id: branch_id
            }
        });

        if (!existBranch) {
            throw new NotFoundException('Branch not found');
        }

        if (
            user.role === Roles.admin &&
            user.branch_id !== branch_id
        ) {
            throw new ForbiddenException(
                "You haven't permission this branch"
            );
        }

        if (user.role === Roles.creator) {

            const existBranches = await this.prisma.branch.findMany({
                where: {
                    center_id: user.center_id
                },
                select: {
                    id: true
                }
            });

            const branchIds = existBranches.map(
                branch => branch.id
            );

            if (!branchIds.includes(branch_id)) {
                throw new ForbiddenException(
                    "You haven't permission this branch"
                );
            }
        }
    }

    async getAll(user: {
        branch_id: number;
        center_id: number;
        role: Roles;
    }) {
        let branchIds: number[] = [];
    
        if (user.role === Roles.admin) {
            branchIds = [user.branch_id];
        }
    
        if (user.role === Roles.creator) {
            const branches = await this.prisma.branch.findMany({
                where: {
                    center_id: user.center_id
                },
                select: {
                    id: true
                }
            });
    
            branchIds = branches.map(branch => branch.id);
        }
    
        const rooms = await this.prisma.room.findMany({
            where: {
                branch_id: {
                    in: branchIds
                },
                status: Status.active
            }
        });
    
        return {
            success: true,
            data: rooms
        };
    }

    async getRooms(branchId:number,user:{branch_id:number,center_id:number,role:Roles}){
        await this.checkBranch(user,branchId)
        let rooms = await this.prisma.room.findMany({
            where:{
                branch_id:branchId,
                status:Status.active
            },
            select:{
                id:true,
                name:true,
                capasity:true
            }
        })

        return {
            success:true,
             data:rooms
        }
    }

   async createRoom(payload : CreateRoomDto,user:{branch_id:number, center_id:number,role:Roles}){
    let existBranch = await this.prisma.branch.findFirst({
        where:{
            id:payload.branch_id
        }
    })

    if (!existBranch) {
        throw new NotFoundException("Branch not found with this branchId")
    }

    await this.checkBranch(user,payload.branch_id)

    let existRoom = await this.prisma.room.findFirst({
        where:{
            name:payload.name,
            branch_id:payload.branch_id
        }
    })

    if (existRoom) {
        throw new ForbiddenException("Room already exist with this name")
    }

     await this.prisma.room.create({
        data:{
            name:payload.name,
            branch_id:payload.branch_id,
            capasity:payload.capacity
        }
    })

    return {
        success:true,
        message:"Room created successfuly"
    }
    }
 
    async updateRoom(
        id: number,
        payload: UpdateRoomDto,
        user: {
            branch_id: number;
            center_id: number;
            role: Roles;
        }
    ) {
        const existRoom = await this.prisma.room.findUnique({
            where: {
                id
            }
        });
    
        if (!existRoom) {
            throw new NotFoundException('Room not found');
        }
    
        await this.checkBranch(user, existRoom.branch_id);
    
        if (payload.branch_id !== undefined) {
            await this.checkBranch(user, payload.branch_id);
        }
    
        const updatedRoom = await this.prisma.room.update({
            where: {
                id
            },
            data: {
                name: payload.name,
                branch_id: payload.branch_id,
                capasity: payload.capacity
            }
        });
    
        return {
            success: true,
            message: 'Room updated successfully',
            data: updatedRoom
        };
    }

    async deleteRoom(
        id: number,
        user: {
            branch_id: number;
            center_id: number;
            role: Roles;
        }
    ) {
        const existRoom = await this.prisma.room.findUnique({
            where: {
                id
            }
        });
    
        if (!existRoom) {
            throw new NotFoundException('Room not found');
        }
    
        await this.checkBranch(user, existRoom.branch_id);
    
        await this.prisma.room.delete({
            where: {
                id
            }
        });
    
        return {
            success: true,
            message: 'Room deleted successfully'
        };
    }


    

}
