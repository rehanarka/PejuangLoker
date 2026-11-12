import { Controller, Get, Param, Query } from '@nestjs/common';
import { PaginationQueryDto } from '../common/dto/pagination.dto.js';
import { CompaniesService } from './companies.service.js';

@Controller('companies')
export class CompaniesController {
  constructor(private readonly companiesService: CompaniesService) {}

  @Get()
  list(
    @Query() query: PaginationQueryDto,
    @Query('q') q?: string,
  ) {
    return this.companiesService.list(query, q);
  }

  @Get(':slug')
  detail(@Param('slug') slug: string) {
    return this.companiesService.detail(slug);
  }
}
