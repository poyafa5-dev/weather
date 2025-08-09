# Implementation Plan: Station Temperature Endpoint

## Overview
Create a new endpoint with a CRUD system for a table containing station temperature data with the following variables:
- station id
- station name
- station name farsi
- otherdata
- temperature
- reporttime

The implementation will follow the existing patterns in the codebase for other modules.

## Implementation Steps

### 1. Create Entity
File: `src/entities/pendag.entity.ts`
- Define a TypeORM entity with the specified fields
- Station data will be retrieved from the existing station table
- Temperature and otherdata fields will store meteorological information
- Reporttime will track when the data was recorded

### 2. Create DTOs
Files:
- `src/dto/create-pendag.dto.ts` - For creating new records
- `src/dto/update-pendag.dto.ts` - For updating existing records

### 3. Create Service
File: `src/services/pendag.service.ts`
- Implement CRUD operations
- Add logic to fetch station data from the existing station table
- Include data validation and error handling

### 4. Create Controller
File: `src/controllers/pendag.controller.ts`
- Implement RESTful endpoints for CRUD operations
- Follow existing controller patterns in the codebase

### 5. Create Module
File: `src/modules/pendag.module.ts`
- Bundle the entity, service, and controller
- Import TypeOrmModule.forFeature for the entity
- Export the service for use in other modules

### 6. Register Module
File: `src/app.module.ts`
- Add the new module to the imports array

## Entity Design
The entity will include:
- Primary generated ID column
- Station ID (foreign key reference)
- Station Name (from station table)
- Station Name Farsi (from station table)
- OtherData field (text)
- Temperature field (double precision)
- ReportTime field (timestamp)
- CreatedAt and UpdatedAt timestamps

## API Endpoints
The controller will expose the following endpoints:
- POST `/pendag` - Create a new record
- GET `/pendag` - Get all records
- GET `/pendag/:id` - Get a specific record by ID
- PATCH `/pendag/:id` - Update a specific record
- DELETE `/pendag/:id` - Delete a specific record

## Data Integration
The service will integrate with the existing station table by:
- Joining with the station entity when creating/updating records
- Fetching station name and station name farsi based on station ID
- Ensuring data consistency between the new table and station table