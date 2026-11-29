import { Type } from 'class-transformer';
import { IsEnum, IsInt, IsOptional, Max, Min } from 'class-validator';
import { ScrapeStatus } from '@prisma/client';

export class UpdateScrapeSearchDto {
  @IsOptional()
  @IsEnum(ScrapeStatus)
  status?: ScrapeStatus;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(3)
  pages?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(6)
  @Max(168)
  frequencyHours?: number;
}
