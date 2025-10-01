import { IsNotEmpty, IsString, IsDateString, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateAppointmentDto {
  @ApiProperty({ example: 'Dişçi Kontrolü' })
  @IsNotEmpty()
  @IsString()
  title: string;

  @ApiProperty({ example: 'Yıllık diş kontrolü', required: false })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ example: '2025-10-05T14:00:00Z' })
  @IsNotEmpty()
  @IsDateString()
  appointmentDate: Date;
}

