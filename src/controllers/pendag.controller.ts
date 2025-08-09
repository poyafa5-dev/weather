import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  ParseIntPipe,
} from '@nestjs/common';
import { PendagService } from '../services/pendag.service';
import { CreatePendagDto } from '../dto/create-pendag.dto';
import { UpdatePendagDto } from '../dto/update-pendag.dto';
import { Pendag } from '../entities/pendag.entity';

@Controller('pendag')
export class PendagController {
  constructor(private readonly pendagService: PendagService) {}

  @Post()
  create(@Body() createPendagDto: CreatePendagDto): Promise<Pendag> {
    return this.pendagService.create(createPendagDto);
  }

  @Get()
  findAll(): Promise<Pendag[]> {
    return this.pendagService.findAll();
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number): Promise<Pendag> {
    return this.pendagService.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updatePendagDto: UpdatePendagDto,
  ): Promise<Pendag> {
    return this.pendagService.update(id, updatePendagDto);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number): Promise<void> {
    return this.pendagService.remove(id);
  }
}