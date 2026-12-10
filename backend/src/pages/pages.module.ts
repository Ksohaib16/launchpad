import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module.js';
import { PagesController } from './pages.controller.js';
import { PagesService } from './pages.service.js';

@Module({
  imports: [PrismaModule],
  controllers: [PagesController],
  providers: [PagesService],
})
export class PagesModule {}
