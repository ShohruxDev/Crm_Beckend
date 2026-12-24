
import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException
} from '@nestjs/common';

import { PrismaService } from '../../core/database/prisma.service.js';

import { CreateGroupDto } from './dto/create.groups.dto.js';
import { UpdateGroupDto } from './dto/update.groups.dto.js';

import {
  Roles,
  Status
} from '../../../generated/prisma/enums.js';

const LESSON_DURATION_HOURS = 2;

export interface UserPayload {
  id: number;
  branch_id: number;
  role: string;
}

@Injectable()
export class GroupsService {
  constructor(private prisma: PrismaService) {}

  private timeToMinutes(time: string): number {
    const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(time);

    if (!match) {
      throw new BadRequestException(
        'Time must be in HH:mm format'
      );
    }

    return Number(match[1]) * 60 + Number(match[2]);
  }

  private isTimeOverlapping(
    start1: number,
    end1: number,
    start2: number,
    end2: number
  ): boolean {
    return start1 < end2 && end1 > start2;
  }

  private async checkCourse(
    courseId: number,
    branchId: number
  ) {
    const course = await this.prisma.course.findFirst({
      where: {
        id: courseId,
        branch_id: branchId,
        status: Status.active
      }
    });

    if (!course) {
      throw new NotFoundException(
        'Course not found in this branch'
      );
    }

    if (course.duration_hourse <= 0) {
      throw new BadRequestException(
        'Course duration must be greater than zero'
      );
    }

    return course;
  }

  private async checkRoom(
    roomId: number,
    branchId: number
  ) {
    const room = await this.prisma.room.findFirst({
      where: {
        id: roomId,
        branch_id: branchId,
        status: Status.active
      }
    });

    if (!room) {
      throw new NotFoundException(
        'Room not found in this branch'
      );
    }

    return room;
  }

  private async checkTeachers(
    teacherIds: number[],
    branchId: number
  ) {
    const ids = [...new Set(teacherIds)];

    if (ids.length === 0) return ids;

    const teachers = await this.prisma.user.findMany({
      where: {
        id: { in: ids },
        branch_id: branchId,
        role: Roles.teacher,
        status: Status.active
      },
      select: {
        id: true
      }
    });

    if (teachers.length !== ids.length) {
      throw new NotFoundException(
        'One or more teachers not found in this branch'
      );
    }

    return ids;
  }

  private async checkStudents(
    studentIds: number[],
    branchId: number
  ) {
    const ids = [...new Set(studentIds)];

    if (ids.length === 0) return ids;

    const students = await this.prisma.user.findMany({
      where: {
        id: { in: ids },
        branch_id: branchId,
        role: Roles.student,
        status: Status.active
      },
      select: {
        id: true
      }
    });

    if (students.length !== ids.length) {
      throw new NotFoundException(
        'One or more students not found in this branch'
      );
    }

    return ids;
  }

  private async checkSchedule(
    data: {
      groupId?: number;
      roomId: number;
      startTime: string;
      duration: number;
      weekDays: any[];
      teacherIds: number[];
      studentIds: number[];
    },
    branchId: number
  ) {
    const newStart = this.timeToMinutes(data.startTime);

    const newEnd = newStart + data.duration * 60;

    if (newEnd > 1440) {
      throw new BadRequestException(
        'Lesson cannot end after midnight'
      );
    }

    const groups = await this.prisma.group.findMany({
      where: {
        branch_id: branchId,
        status: Status.active,

        ...(data.groupId
          ? { id: { not: data.groupId } }
          : {}),

        week_days: {
          hasSome: data.weekDays
        }
      },

      include: {
        groupTeachers: {
          where: {
            status: Status.active
          }
        },

        groupStudents: {
          where: {
            status: Status.active
          }
        }
      }
    });

    for (const group of groups) {
      const oldStart = this.timeToMinutes(
        group.start_time
      );

      const oldEnd =
        oldStart + LESSON_DURATION_HOURS * 60;

      const overlap = this.isTimeOverlapping(
        newStart,
        newEnd,
        oldStart,
        oldEnd
      );

      if (!overlap) continue;

      if (group.room_id === data.roomId) {
        throw new ConflictException(
          `Room is already booked by group: ${group.name}`
        );
      }

      const busyTeacher = group.groupTeachers.some(
        teacher =>
          data.teacherIds.includes(teacher.teacher_id)
      );

      if (busyTeacher) {
        throw new ConflictException(
          `Teacher is already assigned to group: ${group.name}`
        );
      }

      const busyStudent = group.groupStudents.some(
        student =>
          data.studentIds.includes(student.student_id)
      );

      if (busyStudent) {
        throw new ConflictException(
          `Student is already assigned to group: ${group.name}`
        );
      }
    }
  }

  async createGroup(
    payload: CreateGroupDto,
    user: UserPayload
  ) {
    await this.checkCourse(
      payload.course_id,
      user.branch_id
    );

    const room = await this.checkRoom(
      payload.room_id,
      user.branch_id
    );

    const teacherIds = await this.checkTeachers(
      payload.teacherIds ?? [],
      user.branch_id
    );

    const studentIds = await this.checkStudents(
      payload.studentIds ?? [],
      user.branch_id
    );

    if (studentIds.length > room.capasity) {
      throw new BadRequestException(
        'Room capacity exceeded'
      );
    }

    await this.checkSchedule(
      {
        roomId: payload.room_id,
        startTime: payload.start_time,
        duration: LESSON_DURATION_HOURS,
        weekDays: payload.week_days,
        teacherIds,
        studentIds
      },
      user.branch_id
    );

    const group = await this.prisma.group.create({
      data: {
        name: payload.name,
        course_id: payload.course_id,
        room_id: payload.room_id,
        branch_id: user.branch_id,
        week_days: payload.week_days,
        start_time: payload.start_time,
        start_date: new Date(payload.start_date),

        groupTeachers: {
          create: teacherIds.map(teacherId => ({
            teacher_id: teacherId,
            branch_id: user.branch_id
          }))
        },

        groupStudents: {
          create: studentIds.map(studentId => ({
            student_id: studentId,
            branch_id: user.branch_id
          }))
        }
      },

      include: {
        course: true,
        room: true,

        groupTeachers: {
          include: {
            teacher: true
          }
        },

        groupStudents: {
          include: {
            user: true
          }
        }
      }
    });

    return {
      success: true,
      message: 'Group created successfully!'
    };
  }

  async findAll(user: UserPayload) {
    const groups = await this.prisma.group.findMany({
      where: {
        branch_id: user.branch_id,
        status: Status.active
      },

      include: {
        course: true,
        room: true,

        groupTeachers: {
          where: {
            status: Status.active
          },
          include: {
            teacher: true
          }
        },

        groupStudents: {
          where: {
            status: Status.active
          },
          include: {
            user: true
          }
        }
      },

      orderBy: {
        created_at: 'desc'
      }
    });

    return {
      success: true,
      count: groups.length,
      data: groups
    };
  }

  async findOne(
    id: number,
    user: UserPayload
  ) {
    const group = await this.prisma.group.findFirst({
      where: {
        id,
        branch_id: user.branch_id,
        status: Status.active
      },

      include: {
        course: true,
        room: true,

        groupTeachers: {
          where: {
            status: Status.active
          },
          include: {
            teacher: true
          }
        },

        groupStudents: {
          where: {
            status: Status.active
          },
          include: {
            user: true
          }
        }
      }
    });

    if (!group) {
      throw new NotFoundException('Group not found');
    }

    return {
      success: true,
      data: group
    };
  }

  async updateGroup(
    id: number,
    payload: UpdateGroupDto,
    user: UserPayload
  ) {
    const oldGroup = await this.prisma.group.findFirst({
      where: {
        id,
        branch_id: user.branch_id,
        status: Status.active
      },

      include: {
        groupTeachers: {
          where: {
            status: Status.active
          }
        },

        groupStudents: {
          where: {
            status: Status.active
          }
        }
      }
    });

    if (!oldGroup) {
      throw new NotFoundException('Group not found');
    }

    const courseId =
      payload.course_id ?? oldGroup.course_id;

    const roomId =
      payload.room_id ?? oldGroup.room_id;

    const startTime =
      payload.start_time ?? oldGroup.start_time;

    const startDate =
      payload.start_date
        ? new Date(payload.start_date)
        : oldGroup.start_date;

    const weekDays =
      payload.week_days ?? oldGroup.week_days;

    await this.checkCourse(
      courseId,
      user.branch_id
    );

    const room = await this.checkRoom(
      roomId,
      user.branch_id
    );

    const teacherIds = await this.checkTeachers(
      payload.teacherIds ??
        oldGroup.groupTeachers.map(
          item => item.teacher_id
        ),
      user.branch_id
    );

    const studentIds = await this.checkStudents(
      payload.studentIds ??
        oldGroup.groupStudents.map(
          item => item.student_id
        ),
      user.branch_id
    );

    if (studentIds.length > room.capasity) {
      throw new BadRequestException(
        'Room capacity exceeded'
      );
    }

    await this.checkSchedule(
      {
        groupId: id,
        roomId,
        startTime,
        duration: LESSON_DURATION_HOURS,
        weekDays,
        teacherIds,
        studentIds
      },
      user.branch_id
    );

    const group = await this.prisma.$transaction(
      async tx => {
        await tx.group.update({
          where: { id },

          data: {
            name: payload.name,
            course_id: courseId,
            room_id: roomId,
            start_time: startTime,
            start_date: startDate,
            week_days: weekDays
          }
        });

        if (payload.teacherIds !== undefined) {
          await tx.groupteacher.updateMany({
            where: {
              group_id: id,
              status: Status.active
            },

            data: {
              status: Status.inactive
            }
          });

          if (teacherIds.length) {
            await tx.groupteacher.createMany({
              data: teacherIds.map(teacherId => ({
                group_id: id,
                teacher_id: teacherId,
                branch_id: user.branch_id
              }))
            });
          }
        }

        if (payload.studentIds !== undefined) {
          await tx.groupStudent.updateMany({
            where: {
              group_id: id,
              status: Status.active
            },

            data: {
              status: Status.inactive
            }
          });

          if (studentIds.length) {
            await tx.groupStudent.createMany({
              data: studentIds.map(studentId => ({
                group_id: id,
                student_id: studentId,
                branch_id: user.branch_id
              }))
            });
          }
        }

        return tx.group.findUnique({
          where: { id },

          include: {
            course: true,
            room: true,

            groupTeachers: {
              where: {
                status: Status.active
              },
              include: {
                teacher: true
              }
            },

            groupStudents: {
              where: {
                status: Status.active
              },
              include: {
                user: true
              }
            }
          }
        });
      }
    );

    return {
      success: true,
      message: 'Group updated successfully!',
      data: group
    };
  }

  async deleteGroup(
    id: number,
    user: UserPayload
  ) {
    const group = await this.prisma.group.findFirst({
      where: {
        id,
        branch_id: user.branch_id,
        status: Status.active
      }
    });

    if (!group) {
      throw new NotFoundException('Group not found');
    }

    await this.prisma.group.update({
      where: { id },

      data: {
        status: Status.inactive
      }
    });

    return {
      success: true,
      message: 'Group deleted successfully!'
    };
  }
}
