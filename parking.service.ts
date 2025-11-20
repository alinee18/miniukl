import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateParkingDto } from '../create-parking.dto/create-parking.dto';
import { UpdateParkingDto } from '../create-parking.dto/update-parking.dto';
import { Parkir } from '@prisma/client';

@Injectable()
export class ParkingService {
  constructor(private prisma: PrismaService) {}

  // hitung total parkir
  private calculateTotal(jenis: string, durasi: number): number {
    if (!jenis) throw new BadRequestException('Jenis kendaraan harus diisi.');
    if (durasi == null || isNaN(durasi) || durasi < 1)
      throw new BadRequestException('Durasi harus >= 1');

    jenis = jenis.toUpperCase();

    const TARIF_R2_PERTAMA = 3000;
    const TARIF_R2_BERIKUTNYA = 2000;
    const TARIF_R4_PERTAMA = 6000;
    const TARIF_R4_BERIKUTNYA = 4000;

    let tarifPertama = jenis === 'RODA2' ? TARIF_R2_PERTAMA : TARIF_R4_PERTAMA;
    let tarifBerikutnya = jenis === 'RODA2' ? TARIF_R2_BERIKUTNYA : TARIF_R4_BERIKUTNYA;

    return durasi > 1 ? tarifPertama + (durasi - 1) * tarifBerikutnya : tarifPertama;
  }

  // ===== CRUD =====
  async create(createParkingDto: CreateParkingDto): Promise<Parkir> {
    const total = this.calculateTotal(createParkingDto.jenisKendaraan, createParkingDto.durasi);
    return this.prisma.parkir.create({ data: { ...createParkingDto, total } });
  }

  async findOne(id: number): Promise<Parkir> {
    const parking = await this.prisma.parkir.findUnique({ where: { id } });
    if (!parking) throw new BadRequestException('Data parkir tidak ditemukan.');
    return parking;
  }

  async update(id: number, updateParkingDto: UpdateParkingDto): Promise<Parkir> {
    const parking = await this.findOne(id);
    const total = updateParkingDto.durasi
      ? this.calculateTotal(parking.jenisKendaraan, updateParkingDto.durasi)
      : parking.total;

    return this.prisma.parkir.update({
      where: { id },
      data: { ...updateParkingDto, total },
    });
  }

  async remove(id: number): Promise<Parkir> {
    const parking = await this.findOne(id);
    return this.prisma.parkir.delete({ where: { id } });
  }

  async getTotalRevenue(): Promise<number> {
    const parkings = await this.prisma.parkir.findMany();
    return parkings.reduce((sum, p) => sum + p.total, 0);
  }

  // ===== FindAll + Search + Pagination =====
  async findAll(params: { search?: string; page?: number; limit?: number } = {}): Promise<any> {
    const { search, page = 1, limit = 10 } = params;
const where: any = {};

if (search) {
  const searchEnum = search.toLowerCase();
  where.OR = [
    { platNomor: { contains: search } }, // hapus mode
  ];

  if (['roda2', 'roda4'].includes(searchEnum)) {
    where.OR.push({ jenisKendaraan: searchEnum });
  }
}



    const [data, total] = await Promise.all([
      this.prisma.parkir.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { id: 'desc' },
      }),
      this.prisma.parkir.count({ where }),
    ]);

    return {
      items: data,
      total,
      page,
      lastPage: Math.ceil(total / limit),
    };
  }
}
