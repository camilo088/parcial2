import { Controller, Get, Param } from '@nestjs/common';
import { CountriesService } from './countries.service';
import { Country } from './country.entity';

@Controller('countries')
export class CountriesController {
  constructor(private readonly countriesService: CountriesService) {}

  @Get()
  getAll(): Promise<Country[]> {
    return this.countriesService.findAll();
  }

  @Get(':code')
  async getByCode(@Param('code') code: string) {
    const { country, source } = await this.countriesService.findByCodeOrFetch(code);
    return { source, country };
  }
}