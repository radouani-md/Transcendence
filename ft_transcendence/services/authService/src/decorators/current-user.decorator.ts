import { createParamDecorator, ExecutionContext} from "@nestjs/common";
import { CURRENT_USER_KEY } from "../constants/constants.js";
import { JWTPayloadType } from "../utils/type.js";


export const CurrentUser = createParamDecorator(
    (data, context: ExecutionContext) => {
        const request = context.switchToHttp().getRequest();
        const payload: JWTPayloadType = request[CURRENT_USER_KEY];
        return payload;
    }
)