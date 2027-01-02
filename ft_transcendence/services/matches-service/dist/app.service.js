var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { Injectable, BadGatewayException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
let AppService = class AppService {
    confing;
    constructor(confing) {
        this.confing = confing;
    }
    async getMatches() {
        const apiKey = this.confing.getOrThrow("FOOTBALL_API_KEY");
        const apiUrl = this.confing.getOrThrow("FOOTBALL_API_URL");
        const response = await fetch(`${apiUrl}/matches?competitions=PL,PD`, {
            method: 'GET',
            headers: {
                'X-Auth-Token': apiKey,
            },
        });
        if (!response.ok)
            throw new BadGatewayException("Failed to fetch matches");
        return await response.json();
    }
};
AppService = __decorate([
    Injectable(),
    __metadata("design:paramtypes", [ConfigService])
], AppService);
export { AppService };
//# sourceMappingURL=app.service.js.map