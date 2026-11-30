import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { HOWTO_GUIDE } from './howto-guide';
import { HowtoPageComponent } from './howto-page.component';

describe('HowtoPageComponent', () => {
  it('renders one titled section per guide area, each listed in the index', () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(HowtoPageComponent);
    fixture.detectChanges();
    const host: HTMLElement = fixture.nativeElement;
    const sections = HOWTO_GUIDE['pt-BR'].sections;
    expect(host.querySelector('h1')?.textContent).toContain('Como usar o ATLAS');
    // The first area opens as doors; the others are ruled sections.
    expect(host.querySelectorAll('.guide-door')).toHaveLength(sections[0].steps.length);
    expect(host.querySelectorAll('.guide-section')).toHaveLength(sections.length - 1);
    expect(host.querySelectorAll('.guide__index li')).toHaveLength(sections.length);
    expect(host.querySelectorAll('app-seal').length).toBeGreaterThan(0);
    for (const section of sections) expect(host.querySelector(`#${section.id} h2`)).not.toBeNull();
  });

  it('keeps both languages in step', () => {
    const ids = (locale: 'pt-BR' | 'en') => HOWTO_GUIDE[locale].sections.map((s) => s.id);
    expect(ids('en')).toEqual(ids('pt-BR'));
  });
});
