import {
  IsEmail,
  IsNotEmpty,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';

export class RegisterRequest {
  @IsString({ message: 'Name should be a string' })
  @IsNotEmpty({ message: "You didn't define your name" })
  @MaxLength(50, { message: 'Name max length: 50 symbols' })
  @MinLength(1, { message: 'Name min length: 1 symbol' })
  name: string;

  @IsString({ message: 'Email should be a string' })
  @IsNotEmpty({ message: "You didn't define email" })
  @IsEmail({}, { message: 'Incorrect email format' })
  mail: string;

  @IsString({ message: 'Password should be a string' })
  @IsNotEmpty({ message: 'Enter password' })
  @MaxLength(12, { message: 'Password max length: 12 symbols' })
  @MinLength(6, { message: 'Password min length: 6 symbol' })
  pass: string;
}
