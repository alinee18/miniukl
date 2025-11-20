import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  ParseIntPipe,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import { ParkingService } from './parking.service';
import { CreateParkingDto } from '../create-parking.dto/create-parking.dto';
import { UpdateParkingDto } from '../create-parking.dto/update-parking.dto';

@Controller('parking')
export class ParkingController {
  constructor(private readonly parkingService: ParkingService) {}

  @Get('total-revenue')
  async getTotalRevenue() {
    const total = await this.parkingService.getTotalRevenue();
    return { success: true, data: { total } };
  }

  @Post()
  @UsePipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true }))
  async create(@Body() createParkingDto: CreateParkingDto) {
    const parking = await this.parkingService.create(createParkingDto);
    return { success: true, data: parking };
  }

  @Get()
  async findAll(
    @Query('search') search?: string,
    @Query('page') page = 1,
    @Query('limit') limit = 10,
  ) {
    page = Number(page);
    limit = Number(limit);

    const parkings = await this.parkingService.findAll({ search, page, limit });
    return { success: true, data: parkings };
  }

  @Get(':id')
  async findOne(@Param('id', ParseIntPipe) id: number) {
    const parking = await this.parkingService.findOne(id);
    return { success: true, data: parking };
  }

  @Patch(':id')
  @UsePipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true }))
  async update(@Param('id', ParseIntPipe) id: number, @Body() updateParkingDto: UpdateParkingDto) {
    const parking = await this.parkingService.update(id, updateParkingDto);
    return { success: true, data: parking };
  }

  @Delete(':id')
  async remove(@Param('id', ParseIntPipe) id: number) {
    const deletedParking = await this.parkingService.remove(id);
    return { success: true, data: deletedParking };
  }
}
