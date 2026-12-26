// Currency used for the listing's country. Stored amounts remain in USD.
const countryCurrencyPairs = 'AF AFN AL ALL DZ DZD AD EUR AO AOA AR ARS AM AMD AU AUD AT EUR AZ AZN BS BSD BH BHD BD BDT BB BBD BY BYN BE EUR BZ BZD BJ XOF BT BTN BO BOB BA BAM BW BWP BR BRL BN BND BG EUR BF XOF BI BIF KH KHR CM XAF CA CAD CV CVE CF XAF TD XAF CL CLP CN CNY CO COP KM KMF CG XAF CD CDF CR CRC CI XOF HR EUR CU CUP CY EUR CZ CZK DK DKK DJ DJF DO DOP EC USD EG EGP SV USD GQ XAF ER ERN EE EUR SZ SZL ET ETB FJ FJD FI EUR FR EUR GA XAF GM GMD GE GEL DE EUR GH GHS GR EUR GT GTQ GN GNF GY GYD HT HTG HN HNL HK HKD HU HUF IS ISK IN INR ID IDR IR IRR IQ IQD IE EUR IL ILS IT EUR JM JMD JP JPY JO JOD KZ KZT KE KES KW KWD KG KGS LA LAK LV EUR LB LBP LS ZAR LR LRD LY LYD LI CHF LT EUR LU EUR MO MOP MG MGA MW MWK MY MYR MV MVR ML XOF MT EUR MR MRU MU MUR MX MXN MD MDL MC EUR MN MNT ME EUR MA MAD MZ MZN MM MMK NA NAD NP NPR NL EUR NZ NZD NI NIO NE XOF NG NGN KP KPW MK MKD NO NOK OM OMR PK PKR PA PAB PY PYG PE PEN PH PHP PL PLN PT EUR QA QAR RO RON RU RUB RW RWF SA SAR SN XOF RS RSD SG SGD SK EUR SI EUR SO SOS ZA ZAR KR KRW SS SSP ES EUR LK LKR SD SDG SR SRD SE SEK CH CHF SY SYP TW TWD TJ TJS TZ TZS TH THB TN TND TR TRY TM TMT UG UGX UA UAH AE AED GB GBP US USD UY UYU UZ UZS VE VES VN VND YE YER ZM ZMW ZW ZWG'.split(' ');
let countryMap: Record<string, string> | undefined;
export function currencyForCountry(country: string): string {
  if (!countryMap) {
    countryMap = { 'united states': 'USD', 'united kingdom': 'GBP', 'south korea': 'KRW',
      'turkey': 'TRY', 'türkiye': 'TRY', 'uae': 'AED', 'russia': 'RUB' };
    try {
      const names = new Intl.DisplayNames(['en'], { type: 'region' });
      for (let i = 0; i < countryCurrencyPairs.length; i += 2) {
        const code = countryCurrencyPairs[i], currency = countryCurrencyPairs[i + 1];
        countryMap[code.toLowerCase()] = currency;
        const name = names.of(code);
        if (name) countryMap[name.toLowerCase()] = currency;
      }
    } catch { /* ISO country codes remain available */ }
    Object.assign(countryMap, { india: 'INR', 'united states': 'USD', 'united kingdom': 'GBP',
      'united arab emirates': 'AED', 'south korea': 'KRW', 'czech republic': 'CZK' });
  }
  return countryMap[country.trim().toLowerCase()] ?? 'USD';
}
export function formatLocalPrice(usd: number, country: string, rates: Record<string, number>, decimals = false): string {
  const desired = currencyForCountry(country);
  const code = rates[desired] ? desired : 'USD';
  const amount = usd * (rates[code] ?? 1);
  try {
    return new Intl.NumberFormat(code === 'INR' ? 'en-IN' : 'en-US', {
      style: 'currency', currency: code, currencyDisplay: 'narrowSymbol',
      minimumFractionDigits: decimals ? 2 : 0, maximumFractionDigits: decimals ? 2 : 0,
    }).format(amount);
  } catch { return code + ' ' + amount.toFixed(decimals ? 2 : 0); }
}
