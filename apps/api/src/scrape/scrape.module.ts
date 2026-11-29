import { Module } from '@nestjs/common';
import { MeScrapeSearchesController } from './me-scrape-searches.controller.js';
import { MeScrapeSourcesController } from './me-scrape-sources.controller.js';
import { ScrapeSearchesController } from './scrape-searches.controller.js';
import { ScrapeSearchesService } from './scrape-searches.service.js';
import { ScrapeSourcesController } from './scrape-sources.controller.js';
import { ScrapeSourcesService } from './scrape-sources.service.js';

@Module({
  controllers: [
    ScrapeSourcesController,
    MeScrapeSourcesController,
    ScrapeSearchesController,
    MeScrapeSearchesController,
  ],
  providers: [ScrapeSourcesService, ScrapeSearchesService],
})
export class ScrapeModule {}
