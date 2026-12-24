
import {
    CanActivate,
    ExecutionContext,
    ForbiddenException,
    Injectable
} from "@nestjs/common";

import { Reflector } from "@nestjs/core";

@Injectable()
export class RoleGuard implements CanActivate {
    constructor(private reflector: Reflector) {}

    async canActivate(context: ExecutionContext): Promise<boolean> {
        const req = context.switchToHttp().getRequest();

        const roles = this.reflector.get<string[]>(
            "roles",
            context.getHandler()
        );

        if (!roles || roles.length === 0) {
            return true;
        }

        if (!req.user) {
            throw new ForbiddenException("User not found");
        }

        if (!roles.includes(req.user.role)) {
            throw new ForbiddenException("Access denied");
        }

        return true;
    }
}
