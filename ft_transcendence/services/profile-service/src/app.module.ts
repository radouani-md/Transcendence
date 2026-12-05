import { Module } from '@nestjs/common';
import { ProfileModule } from './profile/profile.module.js';
import { UploadsModule } from './uploads/uploads.module.js';
import { ServeStaticModule } from '@nestjs/serve-static';
import { join } from 'node:path';

@Module({
  imports: [
    ServeStaticModule.forRoot({
      rootPath: join(process.cwd(), 'images'),
      serveRoot: '/images',
    }),
    ProfileModule,
    UploadsModule,
  ],
})
export class AppModule {}