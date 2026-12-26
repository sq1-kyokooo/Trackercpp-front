import { Component, effect, inject, input, signal } from '@angular/core';
import { LanguageService } from '../../Language_Translation/language.service';
import { ChampionQuote, ChampionQuotesService } from './champion-quotes.service';

// A random line of the champion. Changing the language translates it instead of choosing another.
@Component({
  selector: 'app-champion-quote',
  template: `
    @if (sgQuote(); as oQuote) {
      <blockquote>{{ oQuote[svLanguage.cpLanguage()] }}</blockquote>
      @if (oQuote.author; as mAuthor) {
        <p>- {{ mAuthor[svLanguage.cpLanguage()] }}</p>
      }
    }
  `,
  styles: `
    :host {
      display: block;
      /* Space for one line while the quotes load, so the page moves less. */
      min-height: 1.35em;
      font-size: clamp(1.125rem, 1rem + 0.8vw, 1.5rem);
      line-height: 1.35;
      text-shadow: 0 1px 10px rgb(0 0 0 / 0.75);
    }
    /* Squada One only has straight quotation marks. */
    blockquote {
      max-width: 46ch;
      margin: 0;
      quotes: '"' '"';
      text-wrap: balance;
      animation: quote-enters 600ms 120ms cubic-bezier(0.2, 0.8, 0.2, 1) backwards;
    }
    blockquote:lang(ja) {
      quotes: '「' '」';
    }
    blockquote::before {
      content: open-quote;
    }
    blockquote::after {
      content: close-quote;
    }
    p {
      margin-top: 4px;
      font-size: 1rem;
      opacity: 0.8;
    }
    @keyframes quote-enters {
      from {
        opacity: 0;
        transform: translateY(14px);
      }
    }
  `,
})
export class ChampionQuoteComponent {
  private readonly svQuotes = inject(ChampionQuotesService);
  protected readonly svLanguage = inject(LanguageService);
  readonly sgChampionName = input.required<string | null>({ alias: 'championName' });
  protected readonly sgQuote = signal<ChampionQuote | null>(null);

  constructor() {
    effect((onCleanup) => {
      let isStillWanted = true;
      onCleanup(() => (isStillWanted = false));
      this.sgQuote.set(null);
      void this.svQuotes.pickRandomQuote(this.sgChampionName()).then((oQuote) => {
        if (isStillWanted) this.sgQuote.set(oQuote);
      });
    });
  }
}
