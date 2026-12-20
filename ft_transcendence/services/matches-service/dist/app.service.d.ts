import { ConfigService } from '@nestjs/config';
export declare class AppService {
    private readonly confing;
    constructor(confing: ConfigService);
    getMatches(): Promise<any>;
}
