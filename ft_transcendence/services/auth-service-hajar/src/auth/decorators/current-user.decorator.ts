import {
  createParamDecorator,
  ExecutionContext
} from "@nestjs/common";

export type JWTPayloadType = {
  sub: string;
  role: "FAN" | "CLUB" | "ADMIN";
};

export const CurrentUser = createParamDecorator(
  (data, context: ExecutionContext) => {
    const request = context.switchToHttp().getRequest();

    const payload: JWTPayloadType = request.user;

    return payload;
  }
);