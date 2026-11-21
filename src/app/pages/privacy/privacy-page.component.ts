import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AtlasIconComponent } from '@shared/ui/icon/icon.component';
import { AtlasSealComponent } from '@shared/ui/seal/seal.component';

@Component({
  selector: 'app-privacy-page',
  imports: [RouterLink, AtlasSealComponent, AtlasIconComponent],
  templateUrl: './privacy-page.component.html',
  styleUrl: './privacy-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PrivacyPageComponent {}
