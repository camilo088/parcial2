import { BadRequestException } from '@nestjs/common';
import { TravelPlansService } from './travel-plans.service';
import { TravelPlan } from './travel-plan.entity';
import { CreateTravelPlanDto } from './dto/create-travel-plan.dto';
import { Country } from '../countries/country.entity';

describe('TravelPlansService', () => {
  let service: TravelPlansService;
  let travelPlanRepo: {
    find: jest.Mock;
    findOne: jest.Mock;
    create: jest.Mock;
    save: jest.Mock;
  };
  let countriesService: {
    findByCodeOrFetch: jest.Mock;
  };

  beforeEach(() => {
    travelPlanRepo = {
      find: jest.fn(),
      findOne: jest.fn(),
      create: jest.fn(),
      save: jest.fn(),
    };
    countriesService = {
      findByCodeOrFetch: jest.fn(),
    };

    service = new TravelPlansService(
      travelPlanRepo as any,
      countriesService as any,
    );
  });

  it('debe crear un plan de viaje válido', async () => {
    const country: Country = {
      code: 'COL',
      name: 'Colombia',
      region: 'Americas',
      subregion: 'South America',
      capital: 'Bogotá',
      population: 50_000_000,
      flagUrl: 'https://flagcdn.com/co.svg',
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    countriesService.findByCodeOrFetch.mockResolvedValue({
      country,
      source: 'api',
    });

    const dto: CreateTravelPlanDto = {
      countryCode: 'COL',
      title: 'Viaje a Colombia',
      startDate: '2025-01-01',
      endDate: '2025-01-10',
      notes: 'Visitar Bogotá',
    };

    const createdPlan: TravelPlan = {
      id: 'uuid-1',
      title: dto.title,
      startDate: new Date(dto.startDate),
      endDate: new Date(dto.endDate),
      notes: dto.notes!,
      country,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    travelPlanRepo.create.mockReturnValue(createdPlan);
    travelPlanRepo.save.mockResolvedValue(createdPlan);

    const result = await service.create(dto);

    expect(countriesService.findByCodeOrFetch).toHaveBeenCalledWith('COL');
    expect(travelPlanRepo.create).toHaveBeenCalled();
    expect(travelPlanRepo.save).toHaveBeenCalledWith(createdPlan);
    expect(result).toBe(createdPlan);
  });

  it('debe lanzar BadRequestException si endDate es anterior a startDate', async () => {
    const dto: CreateTravelPlanDto = {
      countryCode: 'COL',
      title: 'Viaje inválido',
      startDate: '2025-01-10',
      endDate: '2025-01-01',
      notes: undefined,
    };

    await expect(service.create(dto)).rejects.toBeInstanceOf(
      BadRequestException,
    );
  });
});