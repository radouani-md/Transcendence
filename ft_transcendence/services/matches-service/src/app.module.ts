import { Module } from '@nestjs/common';
import {ConfigModule} from  "@nestjs/config";
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
// Standings route.
import { StandingsController } from './standings/standings.controller.js';
// Standings logic.
import { StandingsService } from './standings/standings.service.js';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal:true,
    })
  ],
  // FEAT-03: add the standings route.
  controllers: [AppController, StandingsController],
  // FEAT-03: add the standings logic.
  providers: [AppService, StandingsService],
})
export class AppModule {}
