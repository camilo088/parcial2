import { CountriesService } from './countries.service';
import { Country } from './country.entity';

describe('CountriesService', () => {
  let service: CountriesService;
  let countryRepo: {
    find: jest.Mock;
    findOne: jest.Mock;
    create: jest.Mock;
    save: jest.Mock;
  };
  let provider: {
    findByAlpha3: jest.Mock;
  };

  beforeEach(() => {
    countryRepo = {
      find: jest.fn(),
      findOne: jest.fn(),
      create: jest.fn(),
      save: jest.fn(),
    };
    provider = {
      findByAlpha3: jest.fn(),
    };

    // Inyección manual de dependencias 
    service = new CountriesService(countryRepo as any, provider as any);
  });

  it('debe devolver un país cacheado cuando existe en la base de datos', async () => {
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

    countryRepo.findOne.mockResolvedValue(country);

    const result = await service.findByCodeOrFetch('col');

    expect(countryRepo.findOne).toHaveBeenCalledWith({ where: { code: 'COL' } });
    expect(provider.findByAlpha3).not.toHaveBeenCalled();
    expect(result).toEqual({ country, source: 'cache' });
  });

  it('debe consultar la API y guardar el país cuando no está cacheado', async () => {
    countryRepo.findOne.mockResolvedValue(null);

    provider.findByAlpha3.mockResolvedValue({
      code: 'COL',
      name: 'Colombia',
      region: 'Americas',
      subregion: 'South America',
      capital: 'Bogotá',
      population: 50_000_000,
      flagUrl: 'https://flagcdn.com/co.svg',
    });

    const savedCountry: Country = {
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

    countryRepo.create.mockReturnValue(savedCountry);
    countryRepo.save.mockResolvedValue(savedCountry);

    const result = await service.findByCodeOrFetch('COL');

    expect(provider.findByAlpha3).toHaveBeenCalledWith('COL');
    expect(countryRepo.create).toHaveBeenCalled();
    expect(countryRepo.save).toHaveBeenCalledWith(savedCountry);
    expect(result).toEqual({ country: savedCountry, source: 'api' });
  });
});