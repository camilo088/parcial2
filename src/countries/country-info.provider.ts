import { Injectable } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';

export const COUNTRY_INFO_PROVIDER = 'COUNTRY_INFO_PROVIDER';

export interface CountryInfo {
  code: string;
  name: string;
  region?: string;
  subregion?: string;
  capital?: string;
  population?: number;
  flagUrl?: string;
}

export interface CountryInfoProvider {
  findByAlpha3(code: string): Promise<CountryInfo>;
}

@Injectable()
export class RestCountriesProvider implements CountryInfoProvider {
  constructor(private readonly http: HttpService) {}

  async findByAlpha3(code: string): Promise<CountryInfo> {
    const upper = code.toUpperCase();

    // usamos v3 de RestCountries, filtrando campos
    const url = `https://restcountries.com/v3.1/alpha/${upper}?fields=cca3,name,region,subregion,capital,population,flags`;

    const { data } = await firstValueFrom(this.http.get(url));

    const country = Array.isArray(data) ? data[0] : data;

    if (!country?.cca3) {
      throw new Error(`Country with code ${upper} not found`);
    }

    return {
      code: country.cca3,
      name: country.name?.common ?? upper,
      region: country.region,
      subregion: country.subregion,
      capital: Array.isArray(country.capital) ? country.capital[0] : country.capital,
      population: country.population,
      flagUrl: country.flags?.svg ?? country.flags?.png,
    };
  }
}