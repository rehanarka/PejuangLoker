import { Type } from 'class-transformer';
import { IsEnum, IsInt, IsOptional, Max, Min } from 'class-validator';
import { ScrapeMode, ScrapeStatus } from '@prisma/client';

export class UpdateScrapeSourceDto {
  @IsOptional()
  @IsEnum(ScrapeStatus)
  status?: ScrapeStatus;

  @IsOptional()
  @IsEnum(ScrapeMode)
  mode?: ScrapeMode;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(6)
  @Max(168)
  frequencyHours?: number;
}
