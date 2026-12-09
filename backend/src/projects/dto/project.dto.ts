import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
} from 'class-validator';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';

export class ProjectImageDto {
  @ApiProperty() @IsString() image_url: string;
  @ApiPropertyOptional() @IsOptional() @IsString() caption?: string;
  @ApiPropertyOptional() @IsOptional() @Type(() => Number) @IsInt() display_order?: number;
}

export class CreateProjectDto {
  @ApiProperty() @IsString() title: string;
  @ApiPropertyOptional() @IsOptional() @IsString() slug?: string;
  @ApiProperty() @IsString() description: string;
  @ApiPropertyOptional() @IsOptional() @IsString() content?: string;
  @ApiPropertyOptional({ type: [String] }) @IsOptional() @IsArray() @IsString({ each: true }) tech_stack?: string[];
  @ApiPropertyOptional() @IsOptional() @IsString() category?: string;
  @ApiPropertyOptional({ enum: ['in_progress', 'completed', 'archived', 'maintenance'] })
  @IsOptional()
  @IsIn(['in_progress', 'completed', 'archived', 'maintenance'])
  status?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() github_url?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() live_url?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() image_url?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() security_notes?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() completion_date?: string;
  @ApiPropertyOptional() @IsOptional() @IsBoolean() is_published?: boolean;
  @ApiPropertyOptional() @IsOptional() @IsBoolean() is_featured?: boolean;
  @ApiPropertyOptional() @IsOptional() @Type(() => Number) @IsInt() display_order?: number;
  @ApiPropertyOptional({ type: [ProjectImageDto] })
  @IsOptional()
  @IsArray()
  images?: ProjectImageDto[];
}

export class UpdateProjectDto extends PartialType(CreateProjectDto) {}

export class QueryProjectsDto extends PaginationQueryDto {
  @ApiPropertyOptional() @IsOptional() @IsString() category?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() status?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() published?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() featured?: string;
}
