import { Component, provideAppInitializer } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';

import { initializeTours } from './initialize-tours';
import { TourService } from './tour.service';

@Component({ template: '' })
class BlankPage {}

describe('tour initialization', () => {
  it('leaves the home and verbetes alone, then initializes once on the first tour route', async () => {
    const init = vi.fn();
    TestBed.configureTestingModule({
      providers: [
        provideRouter([{ path: '**', component: BlankPage }]),
        provideAppInitializer(initializeTours),
        { provide: TourService, useValue: { init } },
      ],
    });
    const router = TestBed.inject(Router);
    await router.navigateByUrl('/');
    await router.navigateByUrl('/verbete/karl-marx');
    expect(init).not.toHaveBeenCalled();

    await router.navigateByUrl('/grafos?no=person-karl-marx');
    await vi.waitFor(() => expect(init).toHaveBeenCalledOnce());
    await router.navigateByUrl('/mapa');
    expect(init).toHaveBeenCalledOnce();
  });
});
