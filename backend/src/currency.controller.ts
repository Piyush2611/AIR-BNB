import { Controller, Get } from '@nestjs/common';

@Controller('currency')
export class CurrencyController {
  private rates: Record<string, number> = { USD: 1 };
  private updatedAt: string | null = null;
  private nextAttempt = 0;
  private pending: Promise<void> | null = null;

  @Get()
  async getRates() {
    if (Date.now() >= this.nextAttempt && !this.pending) {
      this.pending = this.refresh().finally(() => { this.pending = null; });
    }
    if (this.pending) await this.pending;
    return { base: 'USD', rates: this.rates, updatedAt: this.updatedAt,
      attribution: 'https://www.exchangerate-api.com' };
  }

  private async refresh() {
    try {
      const response = await fetch('https://open.er-api.com/v6/latest/USD', {
        signal: AbortSignal.timeout(5000),
      });
      if (!response.ok) throw new Error('Rate service unavailable');
      const data = await response.json() as {
        result: string; base_code: string; rates: Record<string, number>; time_last_update_utc: string;
      };
      if (data.result !== 'success' || data.base_code !== 'USD' || data.rates?.USD !== 1) {
        throw new Error('Invalid rate response');
      }
      this.rates = Object.fromEntries(Object.entries(data.rates).filter(([, n]) => Number.isFinite(n) && n > 0));
      this.updatedAt = data.time_last_update_utc;
      this.nextAttempt = Date.now() + 60 * 60 * 1000;
    } catch {
      this.nextAttempt = Date.now() + 60 * 1000;
    }
  }
}
