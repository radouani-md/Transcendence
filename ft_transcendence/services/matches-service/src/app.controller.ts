import { Controller, Get } from '@nestjs/common';
import { AppService } from './app.service.js';

@Controller("/api/matches")
export class AppController {
  constructor(
    private readonly appService: AppService
  ) {}

  @Get()
  getMatches() {
    return this.appService.getMatches();

  }
  
}
