import { TestBed } from '@angular/core/testing';

import { vi } from 'vitest';

import { AtlasPaginationComponent, pageWindow, scrollToListTop } from './pagination.component';

describe('pageWindow', () => {
  it('keeps first, last, current and neighbours, with gaps for skipped ranges', () => {
    expect(pageWindow(1, 3)).toEqual([1, 2, 3]);
    expect(pageWindow(5, 10)).toEqual([1, null, 4, 5, 6, null, 10]);
    expect(pageWindow(3, 10)).toEqual([1, 2, 3, 4, null, 10]);
  });
});

describe('AtlasPaginationComponent', () => {
  it('marks the current page and emits the chosen one', () => {
    const fixture = TestBed.createComponent(AtlasPaginationComponent);
    fixture.componentRef.setInput('page', 2);
    fixture.componentRef.setInput('pageCount', 4);
    fixture.detectChanges();
    const root = fixture.nativeElement as HTMLElement;
    const emitted: number[] = [];
    fixture.componentInstance.pageChange.subscribe((value) => emitted.push(value));
    expect(root.querySelector('[aria-current="page"]')?.textContent?.trim()).toBe('2');
    root.querySelector<HTMLButtonElement>('[aria-label="Página 3 de 4"]')!.click();
    [...root.querySelectorAll<HTMLButtonElement>('button')].at(-1)!.click();
    expect(emitted).toEqual([3, 3]);
  });

  it('renders nothing for a single page', () => {
    const fixture = TestBed.createComponent(AtlasPaginationComponent);
    fixture.componentRef.setInput('page', 1);
    fixture.componentRef.setInput('pageCount', 1);
    fixture.detectChanges();
    expect((fixture.nativeElement as HTMLElement).querySelector('nav')).toBeNull();
  });
});

// 66ebc939: a page change scrolls smoothly to the top of the list, below the fixed header.
describe('scrollToListTop', () => {
  function listAt(top: number, { scrollY = 100, reduced = false } = {}) {
    const scrollTo = vi.fn();
    const view = {
      scrollY,
      scrollTo,
      getComputedStyle: () => ({ scrollPaddingTop: '80px' }),
      matchMedia: () => ({ matches: reduced }),
    };
    const element = {
      ownerDocument: { defaultView: view, documentElement: {} },
      getBoundingClientRect: () => ({ top }),
    } as unknown as HTMLElement;
    return { element, scrollTo };
  }

  it('scrolls smoothly to the list top minus the scroll padding', () => {
    const { element, scrollTo } = listAt(500);
    scrollToListTop(element);
    expect(scrollTo).toHaveBeenCalledWith({ top: 520, behavior: 'smooth' });
  });

  it('jumps without animation under reduced motion and stays put when already there', () => {
    const reduced = listAt(500, { reduced: true });
    scrollToListTop(reduced.element);
    expect(reduced.scrollTo).toHaveBeenCalledWith({ top: 520, behavior: 'auto' });
    const there = listAt(80);
    scrollToListTop(there.element);
    expect(there.scrollTo).not.toHaveBeenCalled();
    expect(() => scrollToListTop(null)).not.toThrow();
  });
});
