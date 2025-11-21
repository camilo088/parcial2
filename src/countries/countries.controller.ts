import {
  Controller,
  Get,
  Param,
  Delete,
  UseGuards,
} from '@nestjs/common';
import { CountriesService } from './countries.service';
import { Country } from './country.entity';
import { DeleteCountryGuard } from './guards/delete-country.guard';

@Controller('countries')
export class CountriesController {
  constructor(private readonly countriesService: CountriesService) {}

  @Get()
  getAll(): Promise<Country[]> {
    return this.countriesService.findAll();
  }

  @Get(':code')
  async getByCode(@Param('code') code: string) {
    const { country, source } = await this.countriesService.findByCodeOrFetch(
      code,
    );
    return { source, country };
  }

  @Delete(':code')
  @UseGuards(DeleteCountryGuard)
  async deleteCountry(@Param('code') code: string) {
    await this.countriesService.remove(code);
    return { message: `Country ${code.toUpperCase()} deleted from cache` };
  }
}