import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { AtlasSectionSwitcherComponent } from './section-switcher.component';

describe('AtlasSectionSwitcherComponent', () => {
  it('renders all main section links and marks the active route', () => {
    TestBed.configureTestingModule({
      imports: [AtlasSectionSwitcherComponent],
      providers: [provideRouter([])],
    });
    const fixture = TestBed.createComponent(AtlasSectionSwitcherComponent);
    fixture.componentRef.setInput('current', '/mapa');
    fixture.detectChanges();

    const root = fixture.nativeElement as HTMLElement;
    const toggle = root.querySelector<HTMLButtonElement>('.switcher__toggle')!;
    const links = Array.from(root.querySelectorAll<HTMLAnchorElement>('.switcher__link'));

    expect(links.length).toBe(6);
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    expect(root.querySelector('.switcher__link[aria-current="page"]')?.getAttribute('href')).toBe(
      '/mapa',
    );
  });

  it('tracks open state and computes menu coordinates on toggle', () => {
    TestBed.configureTestingModule({
      imports: [AtlasSectionSwitcherComponent],
      providers: [provideRouter([])],
    });
    const fixture = TestBed.createComponent(AtlasSectionSwitcherComponent);
    fixture.componentRef.setInput('current', '/grafos');
    fixture.detectChanges();

    const root = fixture.nativeElement as HTMLElement;
    const toggle = root.querySelector<HTMLButtonElement>('.switcher__toggle')!;
    const menu = root.querySelector<HTMLElement>('.switcher__menu')!;

    toggle.getBoundingClientRect = () =>
      ({
        left: 24,
        bottom: 60,
        top: 16,
        right: 120,
        width: 96,
        height: 44,
        x: 24,
        y: 16,
        toJSON: () => ({}),
      }) as DOMRect;

    const openEvent = new Event('toggle');
    Object.defineProperty(openEvent, 'newState', { value: 'open' });
    menu.dispatchEvent(openEvent);
    fixture.detectChanges();

    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    expect(toggle.classList.contains('is-open')).toBe(true);
    expect(fixture.componentInstance.menuPos()).toEqual({ top: 68, left: 24 });

    const closeEvent = new Event('toggle');
    Object.defineProperty(closeEvent, 'newState', { value: 'closed' });
    menu.dispatchEvent(closeEvent);
    fixture.detectChanges();

    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    expect(fixture.componentInstance.menuPos()).toBeNull();
  });
});
