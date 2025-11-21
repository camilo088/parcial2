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

@Module({
  imports: [TypeOrmModule.forFeature([Country]), HttpModule],
  providers: [
    CountriesService,
    {
      provide: COUNTRY_INFO_PROVIDER,
      useClass: RestCountriesProvider,
    },
  ],
  controllers: [CountriesController],
  exports: [CountriesService], // para usarlo en TravelPlansModule
})
export class CountriesModule {}