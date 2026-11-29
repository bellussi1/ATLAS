import { TestBed } from '@angular/core/testing';

import { StopMarkComponent } from './stop-mark.component';

describe('StopMarkComponent', () => {
  it('reflects the read state and emits on click', () => {
    const fixture = TestBed.createComponent(StopMarkComponent);
    fixture.componentRef.setInput('read', true);
    fixture.detectChanges();
    const button: HTMLButtonElement = fixture.nativeElement.querySelector('button');
    expect(button.getAttribute('aria-pressed')).toBe('true');
    let toggles = 0;
    fixture.componentInstance.toggled.subscribe(() => toggles++);
    button.click();
    expect(toggles).toBe(1);
  });
});
