import {
  Inject,
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Country } from './country.entity';
import {
  COUNTRY_INFO_PROVIDER,
  type CountryInfoProvider,
} from './country-info.provider';
import { TravelPlan } from '../travel-plans/travel-plan.entity';

@Injectable()
export class CountriesService {
  constructor(
    @InjectRepository(Country)
    private readonly countryRepo: Repository<Country>,
    @InjectRepository(TravelPlan)
    private readonly travelPlanRepo: Repository<TravelPlan>,
    @Inject(COUNTRY_INFO_PROVIDER)
    private readonly countryInfoProvider: CountryInfoProvider,
  ) {}

  async findAll(): Promise<Country[]> {
    return this.countryRepo.find();
  }

  /**
   * Retorna el país y la fuente: 'cache' si ya existía, 'api' si se trajo y se creó.
   */
  async findByCodeOrFetch(
    code: string,
  ): Promise<{ country: Country; source: 'cache' | 'api' }> {
    const upper = code.toUpperCase();

    let country = await this.countryRepo.findOne({ where: { code: upper } });

    if (country) {
      return { country, source: 'cache' };
    }

    // No está en DB → consultar API externa
    const info = await this.countryInfoProvider.findByAlpha3(upper);

    country = this.countryRepo.create({
      code: info.code,
      name: info.name,
      region: info.region,
      subregion: info.subregion,
      capital: info.capital,
      population: info.population,
      flagUrl: info.flagUrl,
    });

    await this.countryRepo.save(country);

    return { country, source: 'api' };
  }

  async getExisting(code: string): Promise<Country> {
    const upper = code.toUpperCase();
    const country = await this.countryRepo.findOne({ where: { code: upper } });
    if (!country) {
      throw new NotFoundException(`Country with code ${upper} not found`);
    }
    return country;
  }

  /**
   * Elimina un país de la caché (tabla countries) si:
   * - Existe en la base de datos.
   * - No tiene planes de viaje asociados.
   */
  async remove(code: string): Promise<void> {
    const upper = code.toUpperCase();

    const country = await this.countryRepo.findOne({
      where: { code: upper },
    });

    if (!country) {
      throw new NotFoundException(`Country with code ${upper} not found`);
    }

    // Contar planes de viaje asociados a ese país
    const travelPlansCount = await this.travelPlanRepo.count({
      where: { country: { code: upper } },
    });

    if (travelPlansCount > 0) {
      throw new BadRequestException(
        `Cannot delete country ${upper} because it has associated travel plans`,
      );
    }

    await this.countryRepo.remove(country);
  }
}