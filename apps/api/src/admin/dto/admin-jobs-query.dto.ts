import { IsEnum, IsOptional, IsString, MaxLength } from 'class-validator';
import { JobStatus } from '@prisma/client';
import { PaginationQueryDto } from '../../common/dto/pagination.dto.js';

export class AdminJobsQueryDto extends PaginationQueryDto {
  @IsOptional()
  @IsEnum(JobStatus)
  status?: JobStatus;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  q?: string;

  @IsOptional()
  @IsString()
  @MaxLength(80)
  category?: string;
}
