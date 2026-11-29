import { IsIn, IsOptional, IsString, MaxLength } from 'class-validator';
import { JOB_REPORT_REASONS } from '@pejuang-loker/shared';

export class CreateJobReportDto {
  @IsIn([...JOB_REPORT_REASONS])
  reason!: (typeof JOB_REPORT_REASONS)[number];

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  note?: string;
}
