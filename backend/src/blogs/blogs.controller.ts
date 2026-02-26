import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  UseGuards,
  Request,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { Request as ExpressRequest } from 'express';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { BlogsService } from './blogs.service';
import { CreateBlogDto, UpdateBlogDto, CreateCommentDto } from './dto/blog.dto';

interface AuthRequest extends ExpressRequest {
  user: {
    id: string;
  };
}

@Controller('blogs')
@UseGuards(JwtAuthGuard)
export class BlogsController {
  constructor(private blogsService: BlogsService) {}

  @Post()
  create(@Request() req: AuthRequest, @Body() dto: CreateBlogDto) {
    return this.blogsService.create(req.user.id, dto);
  }

  @Get()
  findAll(@Request() req: AuthRequest) {
    return this.blogsService.findUserBlogs(req.user.id);
  }

  @Get(':id')
  findOne(@Param('id') id: string, @Request() req: AuthRequest) {
    return this.blogsService.findOne(id, req.user.id);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Request() req: AuthRequest,
    @Body() dto: UpdateBlogDto,
  ) {
    return this.blogsService.update(id, req.user.id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  remove(@Param('id') id: string, @Request() req: AuthRequest) {
    return this.blogsService.remove(id, req.user.id);
  }

  @Post(':id/like')
  @HttpCode(HttpStatus.OK)
  like(@Param('id') id: string, @Request() req: AuthRequest) {
    return this.blogsService.likeBlog(id, req.user.id);
  }

  @Delete(':id/like')
  @HttpCode(HttpStatus.OK)
  unlike(@Param('id') id: string, @Request() req: AuthRequest) {
    return this.blogsService.unlikeBlog(id, req.user.id);
  }

  @Post(':id/comments')
  addComment(
    @Param('id') id: string,
    @Request() req: AuthRequest,
    @Body() dto: CreateCommentDto,
  ) {
    return this.blogsService.addComment(id, req.user.id, dto);
  }

  @Get(':id/comments')
  getComments(@Param('id') id: string) {
    return this.blogsService.getComments(id);
  }
}