import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Country } from './country.entity';
import {
  COUNTRY_INFO_PROVIDER,
  type CountryInfoProvider,
} from './country-info.provider';

@Injectable()
export class CountriesService {
  constructor(
    @InjectRepository(Country)
    private readonly countryRepo: Repository<Country>,
    @Inject(COUNTRY_INFO_PROVIDER)
    private readonly countryInfoProvider: CountryInfoProvider,
  ) {}

  async findAll(): Promise<Country[]> {
    return this.countryRepo.find();
  }

  /**
   * Retorna el país y la fuente: 'cache' si ya existía, 'api' si se trajo y se creó.
   */
  async findByCodeOrFetch(code: string): Promise<{ country: Country; source: 'cache' | 'api' }> {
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
}