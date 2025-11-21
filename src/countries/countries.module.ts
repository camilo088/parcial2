import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { HttpModule } from '@nestjs/axios';
import { Country } from './country.entity';
import { CountriesService } from './countries.service';
import { CountriesController } from './countries.controller';
import {
  COUNTRY_INFO_PROVIDER,
  RestCountriesProvider,
} from './country-info.provider';
import { TravelPlan } from '../travel-plans/travel-plan.entity';
import { DeleteCountryGuard } from './guards/delete-country.guard';

@Module({
  imports: [TypeOrmModule.forFeature([Country, TravelPlan]), HttpModule],
  providers: [
    CountriesService,
    {
      provide: COUNTRY_INFO_PROVIDER,
      useClass: RestCountriesProvider,
    },
    DeleteCountryGuard,
  ],
  controllers: [CountriesController],
  exports: [CountriesService],
})
export class CountriesModule {}