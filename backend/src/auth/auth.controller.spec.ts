import { Test } from '@nestjs/testing';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';

describe('AuthController', () => {
  let controller: AuthController;
  let authService: AuthService;

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [
        {
          provide: AuthService,
          useValue: {
            login: jest.fn(),
          },
        },
      ],
    }).compile();

    controller = moduleRef.get(AuthController);
    authService = moduleRef.get(AuthService);
  });

  it('delegates login to AuthService', async () => {
    const dto = { username: 'admin', password: 'admin' };
    jest.spyOn(authService, 'login').mockResolvedValue({ access_token: 'token' });

    await expect(controller.login(dto)).resolves.toEqual({ access_token: 'token' });
    expect(authService.login).toHaveBeenCalledWith(dto);
  });
});

