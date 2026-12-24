
import { Roles } from '../../../generated/prisma/enums.js';

declare global {
    namespace Express {
        interface Request {
            user?: {
                id: number;
                role: Roles;
                branch_id: number;
                center_id: number;
            };
        }
    }
}

export {};
