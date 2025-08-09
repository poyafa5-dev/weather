import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  ParseIntPipe,
  Query,
} from '@nestjs/common';
import { ReportRequestService } from '../services/report-request.service';
import { CreateReportRequestDto } from '../dto/create-report-request.dto';
import { UpdateReportRequestDto } from '../dto/update-report-request.dto';
import { ReportRequest } from '../entities/report-request.entity';

@Controller('report-requests')
export class ReportRequestController {
  constructor(private readonly reportRequestService: ReportRequestService) {}

  @Post()
  create(@Body() createReportRequestDto: CreateReportRequestDto): Promise<ReportRequest> {
    return this.reportRequestService.create(createReportRequestDto);
  }

  @Get()
  findAll(@Query('status') status?: string): Promise<ReportRequest[]> {
    if (status) {
      return this.reportRequestService.findByStatus(status);
    }
    return this.reportRequestService.findAll();
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number): Promise<ReportRequest> {
    return this.reportRequestService.findOne(id);
  }

  @Get('requester/:email')
  findByRequesterEmail(@Param('email') email: string): Promise<ReportRequest[]> {
    return this.reportRequestService.findByRequesterEmail(email);
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateReportRequestDto: UpdateReportRequestDto,
  ): Promise<ReportRequest> {
    return this.reportRequestService.update(id, updateReportRequestDto);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number): Promise<void> {
    return this.reportRequestService.remove(id);
  }
}