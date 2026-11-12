import { IsIn, IsOptional, IsUUID } from 'class-validator';

export class ResolveDuplicateDto {
  @IsIn(['MERGE', 'IGNORE'])
  action!: 'MERGE' | 'IGNORE';

  @IsOptional()
  @IsUUID('4')
  keepJobId?: string;
}
