import { Module, forwardRef } from '@nestjs/common';
import { SynopService } from '../services/synop.service';
import { SynopController } from '../controllers/synop.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Synop } from 'src/entities/synop.entity';
import { Station } from 'src/entities/station.entity';
import { Report } from 'src/entities/report.entity';
import { PeriodReport } from 'src/entities/period-report.entity';
import { FileReaderModule } from './file-reader.module';
import { StationService } from '../services/station.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([Synop, Station, Report, PeriodReport]),
    forwardRef(() => FileReaderModule),
  ],
  controllers: [SynopController],
  providers: [SynopService, StationService],
  exports: [SynopService],
})
export class SynopModule {}
