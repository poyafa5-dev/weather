import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { spawn } from 'child_process';
import * as path from 'path';
import { Synop } from '../entities/synop.entity';
import { Repository } from 'typeorm';
import { Report } from '../entities/report.entity';
import { PeriodReport } from '../entities/period-report.entity';

@Injectable()
export class SynopService {
  constructor(
    @InjectRepository(Synop)
    private readonly synopRepository: Repository<Synop>,
    @InjectRepository(Report)
    private reportRepository: Repository<Report>,
    @InjectRepository(PeriodReport)
    private periodReportRepository: Repository<PeriodReport>,
  ) {}
  // Get All Reports (Real Time Data)
  async findAll(): Promise<Synop[]> {
    return await this.synopRepository.find();
  }

  // // Get Report by station_no (Real Time Data)
  // async findByStationNumber(station_no: number): Promise<Synop[]> {
  //   const synopData = await this.synopRepository.find({
  //     where: { station_id },
  //   });
  //   if (!synopData) {
  //     throw new NotFoundException('گزارش با این شماره ایستگاه یافت نشد!');
  //   }
  //   return synopData;
  // }

  // Get Column List
  async getAllColumnsList(): Promise<string[]> {
    const metadata = this.synopRepository.metadata;
    return metadata.columns.map((column) => column.propertyName);
  }

  // Get Column(s) Data by Column Name(s)
  async getColumnDataByName(columnNames: string[]): Promise<any[]> {
    if (!columnNames || columnNames.length === 0) {
      throw new NotFoundException(`نام ستون‌ مشخص نشده است!`);
    }

    const columns = await this.getAllColumnsList();
    const invalidColumns = columnNames.filter(
      (name) => !columns.includes(name),
    );

    if (invalidColumns.length > 0) {
      throw new NotFoundException(
        `ستون‌های نامعتبر: ${invalidColumns.join(', ')}`,
      );
    }
    const queryBuilder = this.synopRepository.createQueryBuilder('synop');
    
    // Build select clause with only requested columns
    const selectColumns = columnNames.map(name => `synop.${name}`);
    queryBuilder.select(selectColumns);
    
    return await queryBuilder.getMany();
  }

  async saveParsedSynop(parsed: any) {
    // Save to Report (append-only)
    const reportEntity = this.reportRepository.create({
      stationId: parsed.stationId,
      reportTime: parsed.reportTime,
      rawText: parsed.rawText,
      type: 'synop',
    });
    await this.reportRepository.save(reportEntity);
    // Upsert to PeriodReport (delete old, insert new)
    await this.periodReportRepository.delete({ stationId: parsed.stationId, type: 'synop' });
    const periodReport = this.periodReportRepository.create({
      stationId: parsed.stationId,
      reportTime: parsed.reportTime,
      type: 'synop',
    });
    await this.periodReportRepository.save(periodReport);
  }

  // Decode a single SYNOP code using Python script
  async decodeSynop(synopCode: string): Promise<any> {
    return new Promise((resolve, reject) => {
      const scriptPath = path.resolve(
        process.cwd(),
        'src',
        'scripts',
        'decode_synop.py',
      );
      const pythonProcess = spawn('python3', [scriptPath, synopCode]);

      let stdoutData = '';
      let stderrData = '';

      pythonProcess.stdout.on('data', (data) => {
        stdoutData += data.toString();
      });

      pythonProcess.stderr.on('data', (data) => {
        stderrData += data.toString();
      });

      pythonProcess.on('close', (code) => {
        if (code !== 0) {
          console.error('Python exited with error code:', code);
          console.error('stderr:', stderrData);
          return reject(new Error(`Python script failed: ${stderrData}`));
        }

        try {
          const result = JSON.parse(stdoutData);
          resolve(result);
        } catch (err) {
          reject(new Error(`Failed to parse JSON: ${err}`));
        }
      });
    });
  }

  // Decode latest SYNOP file
  async decodeLatestSynopFile(): Promise<any> {
    try {
      // Get the latest file from the synop directory
      const synopDir = path.resolve(process.cwd(), 'havabin', 'synop');
      const files = await import('fs/promises').then(fs => fs.readdir(synopDir));
      
      if (files.length === 0) {
        throw new NotFoundException('No SYNOP files found');
      }

      // Sort files and get the latest one
      const latestFile = files.sort().pop();
      const filePath = path.join(synopDir, latestFile);
      
      // Read file content
      const fileContent = await import('fs/promises').then(fs => fs.readFile(filePath, 'utf8'));
      
      // Split into lines and process SYNOP codes
      const synopLines = fileContent
        .split(/\r?\n/)
        .filter(line => line.trim().length > 0);

      const decodedResults = [];
      
      for (const line of synopLines) {
        try {
          const decoded = await this.decodeSynop(line.trim());
          decodedResults.push({
            rawText: line.trim(),
            decoded: decoded
          });
        } catch (error) {
          console.error(`Error decoding SYNOP line: ${line}`, error);
          decodedResults.push({
            rawText: line.trim(),
            error: error.message
          });
        }
      }

      return {
        fileName: latestFile,
        totalLines: synopLines.length,
        results: decodedResults
      };
    } catch (error) {
      throw new NotFoundException(`Failed to decode latest SYNOP file: ${error.message}`);
    }
  }

  // Save SYNOP data to database (called by FileReaderService)
  async saveOnDatabase(): Promise<void> {
    try {
      // Get latest file data and decode it
      const decodedData = await this.decodeLatestSynopFile();
      
      for (const result of decodedData.results) {
        if (result.decoded && !result.error) {
          try {
            // Save parsed SYNOP data
            await this.saveParsedSynop(result.decoded);
          } catch (error) {
            console.error('Error saving parsed SYNOP:', error);
          }
        }
      }
      
      console.log(`Successfully processed ${decodedData.results.length} SYNOP records`);
    } catch (error) {
      console.error('Error in saveOnDatabase:', error);
      throw error;
    }
  }
}
