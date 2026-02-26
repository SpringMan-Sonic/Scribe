import { Controller, Get, Param, Query } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { PublicService } from './public.service';

@Controller('public')
@Throttle({ medium: { limit: 30, ttl: 60000 } })
export class PublicController {
  constructor(private publicService: PublicService) {}

  @Get('feed')
  getFeed(
    @Query('page') page: string = '1',
    @Query('limit') limit: string = '10',
  ) {
    return this.publicService.getFeed(
      Math.max(1, parseInt(page) || 1),
      Math.min(50, Math.max(1, parseInt(limit) || 10)),
    );
  }

  @Get('blogs/:slug')
  getBlog(@Param('slug') slug: string) {
    return this.publicService.getBlogBySlug(slug);
  }
}