import { Type } from 'class-transformer';
import { IsEnum, IsOptional } from 'class-validator';
import { JobReportStatus } from '@prisma/client';
import { PaginationQueryDto } from '../../common/dto/pagination.dto.js';

export class UpdateJobReportDto {
  @IsEnum(JobReportStatus)
  status!: JobReportStatus;
}

export class JobReportsQueryDto extends PaginationQueryDto {
  @IsOptional()
  @Type(() => String)
  @IsEnum(JobReportStatus)
  status?: JobReportStatus;
}
