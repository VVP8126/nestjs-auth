import {
  IsEmail,
  IsNotEmpty,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';

export class LoginRequest {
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
