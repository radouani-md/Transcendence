import { Injectable, BadGatewayException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class AppService {

  constructor( 
    private readonly confing: ConfigService
  ){}

  async getMatches(){

    const apiKey = this.confing.getOrThrow<string>("FOOTBALL_API_KEY");

    const apiUrl = this.confing.getOrThrow<string>("FOOTBALL_API_URL");

    const response = await fetch(`${apiUrl}/matches?competitions=PL,PD`,{
      method: 'GET',
      headers: {
        'X-Auth-Token': apiKey, 
      },
    });

    if (!response.ok)
      throw new BadGatewayException("Failed to fetch matches");

    return await response.json();

  }
}
