/**
 * Suggest the build for the visitor's current platform, then leave every link
 * available. Detection is a convenience, never a gate: the static HTML already
 * contains all platforms, so the page works without JavaScript and the visitor
 * can override a wrong guess.
 *
 * Browser evidence is deliberately coarse. A user agent cannot distinguish an
 * X11 from a Wayland session, so both Linux targets share one card and the page
 * does not claim to know which one is running.
 */

import { ThemePreference } from './theme';

export type Platform = 'android' | 'windows' | 'macos' | 'linux' | 'ios' | 'unknown';

interface UserAgentData {
  platform?: string;
}

const LABELS: Record<Exclude<Platform, 'unknown' | 'ios'>, string> = {
  android: 'Android',
  windows: 'Windows',
  macos: 'macOS',
  linux: 'Linux',
};

/** Detect only what the browser actually exposes; iOS is reported so the page
 * can explain that no iOS build exists instead of suggesting a wrong download. */
export function detectPlatform(navigatorLike: Navigator = navigator): Platform {
  const ua = navigatorLike.userAgent;
  const platform = (navigatorLike as Navigator & { userAgentData?: UserAgentData })
    .userAgentData?.platform ?? navigatorLike.platform ?? '';
  const touchPoints = navigatorLike.maxTouchPoints ?? 0;

  if (/Android/i.test(ua)) return 'android';
  if (/iPhone|iPad|iPod/i.test(ua)) return 'ios';
  // Chromium exposes the real platform here, which is more reliable than the
  // legacy navigator.platform string. iPadOS has no userAgentData and keeps the
  // Macintosh user agent, so the touch-point check below still covers it.
  if (/macOS/i.test(platform)) return 'macos';
  if (/Macintosh/i.test(ua) && touchPoints > 1) return 'ios';
  if (/Win/i.test(platform) || /Windows/i.test(ua)) return 'windows';
  if (/Mac/i.test(platform) || /Macintosh|Mac OS X/i.test(ua)) return 'macos';
  if (/Linux|X11/i.test(platform) || /Linux|X11/i.test(ua)) return 'linux';
  return 'unknown';
}

export class PlatformSuggestion {
  private readonly grid = document.querySelector<HTMLElement>('.platform-grid');
  private readonly note = document.querySelector<HTMLElement>('[data-detection-note]');

  constructor(private readonly platform: Platform = detectPlatform()) {
    this.apply();
  }

  private apply(): void {
    if (!this.grid || !this.note) return;
    const platform = this.platform;

    if (platform === 'ios') {
      this.note.textContent =
        'This looks like an iPhone or iPad. Utterlane has no iOS build; the Android and desktop versions are below.';
      return;
    }

    if (platform === 'unknown') {
      this.note.textContent =
        'We could not identify this device. Choose the platform that matches it; detection is only a suggestion.';
      return;
    }

    const card = this.grid.querySelector<HTMLElement>(`[data-platform="${platform}"]`);
    if (!card) return;

    // Move the whole card, not just its link, so its requirements and status
    // travel with the recommendation and the reading order stays meaningful.
    this.grid.prepend(card);
    card.classList.add('is-detected');
    card.querySelector<HTMLElement>('[data-detected-badge]')?.removeAttribute('hidden');
    this.note.textContent = `This device looks like ${LABELS[platform]}. That platform is first; choose another below if you need a different build.`;
  }
}

new ThemePreference();
new PlatformSuggestion();
