'use client';
import { useEffect, useState } from 'react';
import { API_URL } from './api';
import { currencyForCountry, formatLocalPrice } from './localCurrency';

export function useLocalCurrency() {
  const [rates, setRates] = useState<Record<string, number>>({ USD: 1 });
  useEffect(() => {
    let active = true;
    fetch(API_URL + '/currency').then(r => r.ok ? r.json() : null)
      .then(data => { if (active && data?.rates) setRates(data.rates); }).catch(() => {});
    return () => { active = false; };
  }, []);
  return {
    formatPrice: (usd: number, country: string) => formatLocalPrice(usd, country, rates),
    currency: (country: string) => currencyForCountry(country),
    rate: (country: string) => rates[currencyForCountry(country)] ?? 1,
    hasRate: (country: string) => !!rates[currencyForCountry(country)],
  };
}
