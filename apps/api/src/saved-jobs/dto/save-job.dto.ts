import { IsUUID } from 'class-validator';

export class SaveJobDto {
  @IsUUID('4', { message: 'Job ID tidak valid.' })
  jobId!: string;
}
