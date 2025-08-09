import { IsString, IsEmail, IsOptional, IsEnum } from 'class-validator';

export class CreateReportRequestDto {
  @IsString()
  requesterName: string;

  @IsEmail()
  requesterEmail: string;

  @IsOptional()
  @IsString()
  stationId?: string;

  @IsString()
  reportType: string;

  @IsString()
  description: string;

  @IsOptional()
  @IsEnum(['low', 'medium', 'high', 'urgent'])
  priority?: string;
}