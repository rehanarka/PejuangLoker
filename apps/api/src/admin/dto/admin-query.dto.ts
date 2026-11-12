import { IsEnum, IsOptional, IsString, MaxLength } from 'class-validator';
import { DuplicateStatus } from '@prisma/client';
import { PaginationQueryDto } from '../../common/dto/pagination.dto.js';

export class AuditLogQueryDto extends PaginationQueryDto {
  @IsOptional()
  @IsString()
  @MaxLength(160)
  actor?: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  action?: string;

  @IsOptional()
  @IsString()
  @MaxLength(80)
  entityType?: string;
}

export class DuplicatesQueryDto extends PaginationQueryDto {
  @IsOptional()
  @IsEnum(DuplicateStatus)
  status?: DuplicateStatus;
}
