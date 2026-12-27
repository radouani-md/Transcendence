var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
import { BadRequestException, Controller, Get, Query } from '@nestjs/common';
import { StandingsService } from './standings.service.js';
import { COMPETITION_CODES } from './standings.types.js';
let StandingsController = class StandingsController {
    standingsService;
    constructor(standingsService) {
        this.standingsService = standingsService;
    }
    getStandings(competition = 'PL') {
        const code = COMPETITION_CODES.find((value) => value === competition);
        if (!code) {
            throw new BadRequestException(`competition must be one of: ${COMPETITION_CODES.join(', ')}`);
        }
        return this.standingsService.getStandings(code);
    }
};
__decorate([
    Get(),
    __param(0, Query('competition')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], StandingsController.prototype, "getStandings", null);
StandingsController = __decorate([
    Controller('/api/standings'),
    __metadata("design:paramtypes", [StandingsService])
], StandingsController);
export { StandingsController };
//# sourceMappingURL=standings.controller.js.map