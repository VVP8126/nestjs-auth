import { ApiProperty } from '@nestjs/swagger';
import {
  IsEmail,
  IsNotEmpty,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';

export class RegisterRequest {
  @ApiProperty({
    description: "User's name",
    example: 'Name Surname',
    minLength: 1,
    maxLength: 50,
  })
  @IsString({ message: 'Name should be a string' })
  @IsNotEmpty({ message: "You didn't define your name" })
  @MaxLength(50, { message: 'Name max length: 50 symbols' })
  @MinLength(1, { message: 'Name min length: 1 symbol' })
  name: string;

  @ApiProperty({
    description: "User's email",
    example: 'usermail@mail.com',
  })
  @IsString({ message: 'Email should be a string' })
  @IsNotEmpty({ message: "You didn't define email" })
  @IsEmail({}, { message: 'Incorrect email format' })
  mail: string;

  @ApiProperty({
    description: 'Password',
    example: 'somepassword',
    minLength: 6,
    maxLength: 12,
  })
  @IsString({ message: 'Password should be a string' })
  @IsNotEmpty({ message: 'Enter password' })
  @MaxLength(12, { message: 'Password max length: 12 symbols' })
  @MinLength(6, { message: 'Password min length: 6 symbol' })
  pass: string;
}
