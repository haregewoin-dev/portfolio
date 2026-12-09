import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Query,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBearerAuth, ApiBody, ApiConsumes, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AuthenticatedUser, CurrentUser } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { SupabaseService } from '../supabase/supabase.service';

const ALLOWED_IMAGE_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/svg+xml',
]);

const ALLOWED_DOC_TYPES = new Set([
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
]);

const MAX_IMAGE_BYTES = 10 * 1024 * 1024; // 10MB
const MAX_DOC_BYTES = 15 * 1024 * 1024; // 15MB

@ApiTags('Media Library')
@ApiBearerAuth()
@Roles('admin')
@Controller('media')
export class MediaController {
  constructor(private readonly supabase: SupabaseService) {}

  @Get()
  @ApiOperation({ summary: 'List uploaded media files with optional folder and search filter' })
  async findAll(@Query('folder') folder?: string, @Query('search') search?: string) {
    let req = this.supabase
      .getAdminClient()
      .from('media_files')
      .select('*')
      .order('created_at', { ascending: false });

    if (folder && folder !== 'all') {
      req = req.eq('folder', folder);
    }
    if (search) {
      req = req.ilike('original_name', `%${search}%`);
    }

    const { data, error } = await req;
    if (error) throw error;
    return data ?? [];
  }

  @Post('upload')
  @UseInterceptors(FileInterceptor('file'))
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: { type: 'string', format: 'binary' },
        folder: { type: 'string', example: 'projects' },
      },
    },
  })
  @ApiOperation({ summary: 'Upload an image or CV document to Supabase Storage' })
  async upload(
    @UploadedFile() file: Express.Multer.File,
    @Body('folder') folder = 'general',
    @CurrentUser() user: AuthenticatedUser,
  ) {
    if (!file) {
      throw new BadRequestException('No file provided');
    }

    const isImage = ALLOWED_IMAGE_TYPES.has(file.mimetype);
    const isDoc = ALLOWED_DOC_TYPES.has(file.mimetype);

    if (!isImage && !isDoc) {
      throw new BadRequestException(
        `Unsupported file type "${file.mimetype}". Allowed: JPEG, PNG, WebP, GIF, SVG, PDF, DOC, DOCX.`,
      );
    }

    if (isImage && file.size > MAX_IMAGE_BYTES) {
      throw new BadRequestException('Image size must be 10MB or less');
    }
    if (isDoc && file.size > MAX_DOC_BYTES) {
      throw new BadRequestException('Document size must be 15MB or less');
    }

    const bucket = isDoc ? 'documents' : 'portfolio-media';
    const safeFolder = folder.replace(/[^a-zA-Z0-9_-]/g, '') || 'general';
    const ext = file.originalname.split('.').pop() || 'bin';
    const fileName = `${Date.now()}-${Math.random().toString(36).slice(2, 9)}.${ext}`;
    const storagePath = `${safeFolder}/${fileName}`;

    const client = this.supabase.getAdminClient();
    const { error: uploadError } = await client.storage
      .from(bucket)
      .upload(storagePath, file.buffer, {
        contentType: file.mimetype,
        upsert: false,
      });

    if (uploadError) throw uploadError;

    const { data: publicUrlData } = client.storage.from(bucket).getPublicUrl(storagePath);

    const { data: record, error: dbError } = await client
      .from('media_files')
      .insert({
        file_name: fileName,
        original_name: file.originalname,
        bucket,
        folder: safeFolder,
        storage_path: storagePath,
        public_url: publicUrlData.publicUrl,
        mime_type: file.mimetype,
        size_bytes: file.size,
        uploaded_by: user.id,
      })
      .select()
      .single();

    if (dbError) throw dbError;
    await this.supabase.logActivity(user.id, 'upload', 'media_files', record.id, `Uploaded ${file.originalname}`);
    return record;
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a file from Supabase Storage and media_files table' })
  async remove(@Param('id') id: string, @CurrentUser() user: AuthenticatedUser) {
    const client = this.supabase.getAdminClient();
    const { data: existing, error: fetchError } = await client
      .from('media_files')
      .select('*')
      .eq('id', id)
      .maybeSingle();
    if (fetchError) throw fetchError;

    if (existing) {
      await client.storage.from(existing.bucket).remove([existing.storage_path]);
      const { error: delError } = await client.from('media_files').delete().eq('id', id);
      if (delError) throw delError;
      await this.supabase.logActivity(user.id, 'delete', 'media_files', id, `Deleted ${existing.original_name}`);
    }

    return { deleted: true, id };
  }
}
