import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TravelPlan } from './travel-plan.entity';
import { CreateTravelPlanDto } from './dto/create-travel-plan.dto';
import { CountriesService } from '../countries/countries.service';

@Injectable()
export class TravelPlansService {
  constructor(
    @InjectRepository(TravelPlan)
    private readonly travelPlanRepo: Repository<TravelPlan>,
    private readonly countriesService: CountriesService,
  ) {}

  async create(dto: CreateTravelPlanDto): Promise<TravelPlan> {
    const { countryCode, title, startDate, endDate, notes } = dto;

    const start = new Date(startDate);
    const end = new Date(endDate);

    if (end < start) {
      throw new BadRequestException('endDate must be after startDate');
    }

    // Esto garantiza que el país exista en la caché;
    // si no existe, CountriesService lo trae de la API y lo guarda.
    const { country } = await this.countriesService.findByCodeOrFetch(countryCode);

    const plan = this.travelPlanRepo.create({
      title,
      startDate: start,
      endDate: end,
      notes,
      country,
    });

    return this.travelPlanRepo.save(plan);
  }

  findAll(): Promise<TravelPlan[]> {
    return this.travelPlanRepo.find({ order: { startDate: 'ASC' } });
  }

  async findOne(id: string): Promise<TravelPlan> {
    const plan = await this.travelPlanRepo.findOne({ where: { id } });
    if (!plan) {
      throw new NotFoundException(`Travel plan with id ${id} not found`);
    }
    return plan;
  }
}