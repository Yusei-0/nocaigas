import { bootstrapApplication } from '@angular/platform-browser';
import { provideHttpClient } from '@angular/common/http';
import { importProvidersFrom } from '@angular/core';
import { RouteReuseStrategy, provideRouter, withPreloading, PreloadAllModules } from '@angular/router';
import { IonicRouteStrategy, provideIonicAngular } from '@ionic/angular/standalone';
import {
  Bell,
  CalendarCheck,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  Circle,
  Eye,
  EyeOff,
  Flag,
  GitFork,
  KeyRound,
  Layers3,
  LocateFixed,
  LucideAngularModule,
  Menu,
  Paperclip,
  PencilLine,
  Plus,
  Repeat2,
  Search,
  Settings,
  Sparkles,
  SquareCheck,
  Target,
  Trash2,
  UserRound,
  X,
} from 'lucide-angular';

import { routes } from './app/app.routes';
import { AppComponent } from './app/app.component';

bootstrapApplication(AppComponent, {
  providers: [
    { provide: RouteReuseStrategy, useClass: IonicRouteStrategy },
    importProvidersFrom(
      LucideAngularModule.pick({
        Bell,
        CalendarCheck,
        ChevronLeft,
        ChevronRight,
        CheckCircle2,
        Circle,
        Eye,
        EyeOff,
        Flag,
        GitFork,
        KeyRound,
        Layers3,
        LocateFixed,
        Menu,
        Paperclip,
        PencilLine,
        Plus,
        Repeat2,
        Search,
        Settings,
        Sparkles,
        SquareCheck,
        Target,
        Trash2,
        UserRound,
        X,
      }),
    ),
    provideHttpClient(),
    provideIonicAngular(),
    provideRouter(routes, withPreloading(PreloadAllModules)),
  ],
});
