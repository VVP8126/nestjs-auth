import { ApiProperty } from '@nestjs/swagger';

export class AuthResponse {
  @ApiProperty({
    description: 'JWT access token',
    example: 'eyjbvrjnvkrfrfkrmfrkfr.rjnrjnvr....so_on',
  })
  accessToken: string;
}
