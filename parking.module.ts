import { Module } from '@nestjs/common';
import { ParkingService } from './dto/parking/parking.service';
import { ParkingController } from './dto/parking/parking.controller';

@Module({
  providers: [ParkingService],
  controllers: [ParkingController]
})
export class ParkingModule {}
