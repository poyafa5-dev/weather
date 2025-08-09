import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Pendag } from '../entities/pendag.entity';
import { CreatePendagDto } from '../dto/create-pendag.dto';
import { UpdatePendagDto } from '../dto/update-pendag.dto';
import { Station } from '../entities/station.entity';

@Injectable()
export class PendagService {
  constructor(
    @InjectRepository(Pendag)
    private pendagRepository: Repository<Pendag>,
    @InjectRepository(Station)
    private stationRepository: Repository<Station>,
  ) {}

  async create(createPendagDto: CreatePendagDto): Promise<Pendag> {
    // Fetch station data from the station table
    const station = await this.stationRepository.findOne({
      where: { station_id: createPendagDto.stationId }
    });

    if (!station) {
      throw new NotFoundException(`Station with ID ${createPendagDto.stationId} not found`);
    }

    // Create the pendag record with station data
    const pendag = this.pendagRepository.create({
      ...createPendagDto,
      stationName: station.station_name,
      stationNameFarsi: station.station_name_farsi,
    });

    return await this.pendagRepository.save(pendag);
  }

  async findAll(): Promise<Pendag[]> {
    return await this.pendagRepository.find();
  }

  async findOne(id: number): Promise<Pendag> {
    const pendag = await this.pendagRepository.findOne({
      where: { id },
    });

    if (!pendag) {
      throw new NotFoundException(`Pendag record with ID ${id} not found`);
    }

    return pendag;
  }

  async update(id: number, updatePendagDto: UpdatePendagDto): Promise<Pendag> {
    // Fetch the existing record
    let pendag = await this.pendagRepository.findOne({
      where: { id },
    });

    if (!pendag) {
      throw new NotFoundException(`Pendag record with ID ${id} not found`);
    }

    // If stationId is being updated, fetch new station data
    if (updatePendagDto.stationId) {
      const station = await this.stationRepository.findOne({
        where: { station_id: updatePendagDto.stationId }
      });

      if (!station) {
        throw new NotFoundException(`Station with ID ${updatePendagDto.stationId} not found`);
      }

      // Update station name fields
      updatePendagDto.stationName = station.station_name;
      updatePendagDto.stationNameFarsi = station.station_name_farsi;
    }

    // Update the record
    Object.assign(pendag, updatePendagDto);
    return await this.pendagRepository.save(pendag);
  }

  async remove(id: number): Promise<void> {
    const pendag = await this.findOne(id);
    await this.pendagRepository.remove(pendag);
  }
}