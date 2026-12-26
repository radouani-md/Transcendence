var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { Type } from 'class-transformer';
import { IsInt, IsOptional, IsUUID, Max, Min } from 'class-validator';
import { MAX_MESSAGES_LIMIT } from '../chat.types.js';
export class GetMessagesQueryDto {
    limit;
    cursor;
}
__decorate([
    IsOptional(),
    Type(() => Number),
    IsInt(),
    Min(1),
    Max(MAX_MESSAGES_LIMIT),
    __metadata("design:type", Number)
], GetMessagesQueryDto.prototype, "limit", void 0);
__decorate([
    IsOptional(),
    IsUUID(),
    __metadata("design:type", String)
], GetMessagesQueryDto.prototype, "cursor", void 0);
//# sourceMappingURL=get-messages-query.dto.js.map