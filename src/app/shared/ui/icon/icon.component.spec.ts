import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { AtlasIconComponent, type AtlasIconName } from './icon.component';

@Component({
  imports: [AtlasIconComponent],
  template: '<app-icon [name]="name" [label]="label" />',
})
class IconHost {
  name: AtlasIconName = 'arrow-right';
  label: string | null = null;
}

describe('interface icon', () => {
  it('draws an SVG hidden from assistive tech when decorative', () => {
    const fixture = TestBed.createComponent(IconHost);
    fixture.detectChanges();
    const svg = (fixture.nativeElement as HTMLElement).querySelector('app-icon svg')!;

    expect(svg.querySelectorAll('path, line, polyline').length).toBeGreaterThan(0);
    expect(svg.getAttribute('aria-hidden')).toBe('true');
    expect(fixture.nativeElement.textContent.trim()).toBe('');
  });

  it('exposes a title when the icon stands alone', () => {
    const fixture = TestBed.createComponent(IconHost);
    Object.assign(fixture.componentInstance, { name: 'close', label: 'Fechar' });
    fixture.detectChanges();
    const svg = (fixture.nativeElement as HTMLElement).querySelector('app-icon svg')!;

    expect(svg.querySelector('title')?.textContent).toBe('Fechar');
    expect(svg.getAttribute('aria-hidden')).not.toBe('true');
  });

  it('updates the glyph, dimensions and accessibility when inputs change', () => {
    const fixture = TestBed.createComponent(AtlasIconComponent);
    fixture.componentRef.setInput('name', 'arrow-right');
    fixture.detectChanges();
    const svg = (fixture.nativeElement as HTMLElement).querySelector('svg')!;

    fixture.componentRef.setInput('name', 'help');
    fixture.componentRef.setInput('label', 'Ajuda');
    fixture.componentRef.setInput('size', 16);
    fixture.detectChanges();

    expect(svg.getAttribute('width')).toBe('16');
    expect(svg.getAttribute('height')).toBe('16');
    expect(svg.getAttribute('stroke-width')).toBe('2.25');
    expect(svg.classList.contains('lucide-help-circle')).toBe(true);
    expect(svg.querySelector('circle')?.getAttribute('r')).toBe('10');
    expect(svg.querySelector('path')?.getAttribute('d')).toBe('M9 9.5a3 2.5 0 016 0c0 2-2 2-3 3.5');
    expect(svg.querySelector('title')?.namespaceURI).toBe('http://www.w3.org/2000/svg');
    expect(svg.getAttribute('aria-hidden')).toBeNull();

    fixture.componentRef.setInput('label', null);
    fixture.detectChanges();

    expect(svg.querySelector('title')).toBeNull();
    expect(svg.getAttribute('aria-hidden')).toBe('true');
  });
});
