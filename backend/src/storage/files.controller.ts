import { Controller, Get, Param, Req, Res } from '@nestjs/common';
import { Public } from '@nestjs/authentication';
import { serveFile, StorageDisk } from '@nestjs/storage';
import type { Request, Response } from 'express';

@Public()
@Controller('files')
export class FilesController {
  constructor(private readonly disk: StorageDisk) {}

  @Get(':file')
  serve(
    @Param('file') file: string,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    return serveFile(this.disk, file, { req, res, disposition: 'inline' });
  }
}
