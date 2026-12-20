import { SetMetadata } from "@nestjs/common";
import { Role } from "../utils/enums.js";


export const Roles = (...roles: Role[]) => SetMetadata('roles', roles);