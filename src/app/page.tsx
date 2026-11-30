'use client';

import { useState, useEffect, useCallback, FormEvent, ChangeEvent } from 'react';

const CURRENCIES = [
  { code: 'USD', symbol: '$' }, { code: 'EUR', symbol: '€' }, { code: 'GBP', symbol: '£' },
  { code: 'JPY', symbol: '¥' }, { code: 'AUD', symbol: 'A$' }, { code: 'CAD', symbol: 'C$' },
  { code: 'CHF', symbol: 'CHF' }, { code: 'CNY', symbol: '¥' }, { code: 'INR', symbol: '₹' },
  { code: 'NGN', symbol: '₦' }, { code: 'NZD', symbol: 'NZ$' }, { code: 'SEK', symbol: 'kr' },
  { code: 'MXN', symbol: 'MX$' }, { code: 'SGD', symbol: 'S$' }, { code: 'HKD', symbol: 'HK$' },
  { code: 'NOK', symbol: 'kr' }, { code: 'DKK', symbol: 'kr' }, { code: 'ZAR', symbol: 'R' },
  { code: 'TRY', symbol: '₺' }, { code: 'RUB', symbol: '₽' }, { code: 'BRL', symbol: 'R$' },
  { code: 'KRW', symbol: '₩' }, { code: 'PLN', symbol: 'zł' }, { code: 'CZK', symbol: 'Kč' },
  { code: 'HUF', symbol: 'Ft' }, { code: 'ILS', symbol: '₪' }, { code: 'THB', symbol: '฿' },
  { code: 'IDR', symbol: 'Rp' }, { code: 'MYR', symbol: 'RM' }, { code: 'PHP', symbol: '₱' },
  { code: 'RON', symbol: 'lei' }
];

const CRYPTOS = [
  { id: 'bitcoin', symbol: '₿', name: 'Bitcoin (BTC)' },
  { id: 'ethereum', symbol: 'Ξ', name: 'Ethereum (ETH)' },
  { id: 'tether', symbol: '₮', name: 'Tether (USDT)' },
  { id: 'binancecoin', symbol: 'BNB', name: 'BNB (BNB)' },
  { id: 'solana', symbol: 'SOL', name: 'Solana (SOL)' },
  { id: 'ripple', symbol: 'XRP', name: 'XRP (XRP)' },
  { id: 'usd-coin', symbol: 'USDC', name: 'USD Coin (USDC)' },
  { id: 'staked-ether', symbol: 'stETH', name: 'Staked Ether (stETH)' },
  { id: 'dogecoin', symbol: 'Ð', name: 'Dogecoin (DOGE)' },
  { id: 'cardano', symbol: 'ADA', name: 'Cardano (ADA)' },
  { id: 'tron', symbol: 'TRX', name: 'TRON (TRX)' },
  { id: 'avalanche-2', symbol: 'AVAX', name: 'Avalanche (AVAX)' },
  { id: 'polkadot', symbol: 'DOT', name: 'Polkadot (DOT)' },
  { id: 'polygon', symbol: 'MATIC', name: 'Polygon (MATIC)' },
  { id: 'chainlink', symbol: 'LINK', name: 'Chainlink (LINK)' },
  { id: 'near', symbol: 'NEAR', name: 'NEAR Protocol (NEAR)' },
  { id: 'uniswap', symbol: 'UNI', name: 'Uniswap (UNI)' },
  { id: 'litecoin', symbol: 'Ł', name: 'Litecoin (LTC)' },
  { id: 'bitcoin-cash', symbol: 'BCH', name: 'Bitcoin Cash (BCH)' },
  { id: 'stellar', symbol: 'XLM', name: 'Stellar (XLM)' }
];

const ENERGY_UNITS = [
  { code: 'J', label: 'Joule (J)' }, { code: 'kJ', label: 'Kilojoule (kJ)' },
  { code: 'MJ', label: 'Megajoule (MJ)' }, { code: 'GJ', label: 'Gigajoule (GJ)' },
  { code: 'cal', label: 'Calorie (cal)' }, { code: 'kcal', label: 'Kilocalorie (kcal)' },
  { code: 'Wh', label: 'Watt-hour (Wh)' }, { code: 'kWh', label: 'Kilowatt-hour (kWh)' },
  { code: 'MWh', label: 'Megawatt-hour (MWh)' }, { code: 'BTU', label: 'BTU' },
  { code: 'therm', label: 'Therm' }, { code: 'eV', label: 'Electronvolt (eV)' },
  { code: 'erg', label: 'Erg' }, { code: 'ft_lbf', label: 'Foot-pound (ft·lbf)' }
];

const RATE_UNITS = [
  { code: 'per_second', label: 'Per second (/s)' }, { code: 'per_minute', label: 'Per minute (/min)' },
  { code: 'per_hour', label: 'Per hour (/hr)' }, { code: 'per_day', label: 'Per day (/day)' },
  { code: 'per_week', label: 'Per week (/wk)' }, { code: 'per_month', label: 'Per month (/mo)' },
  { code: 'per_year', label: 'Per year (/yr)' }
];

type ConverterType = 'currency' | 'crypto' | 'energy' | 'rate';

interface ConverterState {
  from: string;
  to: string;
  amount: string;
  loading: boolean;
  result: string | null;
  error: string | null;
}

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:3000';

const CURRENCY_SYMBOLS = Object.fromEntries(CURRENCIES.map(c => [c.code, c.symbol]));
const CRYPTO_SYMBOLS = Object.fromEntries(CRYPTOS.map(c => [c.id, c.symbol]));

const INITIAL_STATE: Record<ConverterType, ConverterState> = {
  currency: { from: 'USD', to: 'NGN', amount: '1', loading: false, result: null, error: null },
  crypto: { from: 'bitcoin', to: 'usd-coin', amount: '1', loading: false, result: null, error: null },
  energy: { from: 'J', to: 'kWh', amount: '1', loading: false, result: null, error: null },
  rate: { from: 'per_second', to: 'per_hour', amount: '1', loading: false, result: null, error: null },
};

const TAB_CONFIG = {
  currency: { label: 'Currency', icon: CurrencyIcon, symbol: true },
  crypto: { label: 'Crypto', icon: CryptoIcon, symbol: true },
  energy: { label: 'Energy', icon: EnergyIcon, symbol: false },
  rate: { label: 'Rate', icon: RateIcon, symbol: false },
} as const;

function CurrencyIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="6" width="18" height="12" rx="3" />
      <path d="M3 12h18" />
      <path d="M9 12v6" />
      <path d="M15 12v6" />
    </svg>
  );
}

function CryptoIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <path d="M12 6v12M6 12h12" />
    </svg>
  );
}

function EnergyIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
    </svg>
  );
}

function RateIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <path d="M12 6v6l4 2" />
    </svg>
  );
}

function SwapIcon({ className, rotated }: { className?: string; rotated?: boolean }) {
  return (
    <svg className={className} style={{ transform: rotated ? 'rotate(180deg)' : 'none' }} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 7V12H8" />
      <path d="M3 12C3 12 7 6 14 6H21" />
      <path d="M21 17V12H16" />
      <path d="M21 12C21 12 17 18 10 18H3" />
    </svg>
  );
}

function ArrowIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 12H19" />
      <path d="M12 5L19 12L12 19" />
    </svg>
  );
}

function Select({ value, onChange, options, placeholder, className = '', disabled }: {
  value: string;
  onChange: (e: ChangeEvent<HTMLSelectElement>) => void;
  options: { value: string; label: string }[];
  placeholder?: string;
  className?: string;
  disabled?: boolean;
}) {
  return (
    <select
      value={value}
      onChange={onChange}
      disabled={disabled}
      className={`w-full px-4 py-3 text-base font-medium text-gray-900 bg-white border border-gray-300 rounded-xl focus:border-primary focus:ring-3 focus:ring-primary/20 transition-colors disabled:bg-gray-100 disabled:text-gray-500 disabled:cursor-not-allowed ${className}`}
    >
      {placeholder && <option value="" disabled>{placeholder}</option>}
      {options.map(opt => (
        <option key={opt.value} value={opt.value}>{opt.label}</option>
      ))}
    </select>
  );
}

function Input({ value, onChange, placeholder, symbol, type = 'number', className = '', disabled, inputMode = 'decimal', step = 'any', min = '0' }: {
  value: string;
  onChange: (e: ChangeEvent<HTMLInputElement>) => void;
  placeholder?: string;
  symbol?: string;
  type?: string;
  className?: string;
  disabled?: boolean;
  inputMode?: string;
  step?: string;
  min?: string;
}) {
  return (
    <div className="relative">
      {symbol && (
        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-xl font-semibold text-gray-500 transition-colors peer-focus-within:text-primary pointer-events-none">
          {symbol}
        </span>
      )}
      <input
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        inputMode={inputMode as 'decimal' | 'numeric' | 'text' | 'none' | 'tel' | 'search' | 'email' | 'url' | undefined}
        step={step}
        min={min}
        disabled={disabled}
        className={`w-full pl-${symbol ? '10' : '4'} pr-4 py-3 text-base font-medium text-gray-900 bg-white border border-gray-300 rounded-xl focus:border-primary focus:ring-3 focus:ring-primary/20 transition-colors disabled:bg-gray-100 disabled:text-gray-500 disabled:cursor-not-allowed ${className}`}
      />
    </div>
  );
}

function ConverterPanel({ type, state, onChange, onConvert, onSwap }: {
  type: ConverterType;
  state: ConverterState;
  onChange: (field: keyof ConverterState, value: string) => void;
  onConvert: () => void;
  onSwap: () => void;
}) {
  const config = TAB_CONFIG[type];
  const isCurrency = type === 'currency' || type === 'crypto';
  const symbol = isCurrency
    ? (type === 'currency' ? CURRENCY_SYMBOLS[state.from] : CRYPTO_SYMBOLS[state.from])
    : undefined;

  const fromOptions = type === 'currency'
    ? CURRENCIES.map(c => ({ value: c.code, label: `${c.code} ${c.symbol}` }))
    : type === 'crypto'
    ? CRYPTOS.map(c => ({ value: c.id, label: `${c.symbol} ${c.name}` }))
    : type === 'energy'
    ? ENERGY_UNITS.map(u => ({ value: u.code, label: u.label }))
    : RATE_UNITS.map(u => ({ value: u.code, label: u.label }));

  const toOptions = fromOptions.filter(o => o.value !== state.from);

  return (
    <form onSubmit={e => { e.preventDefault(); onConvert(); }} className="space-y-5">
      <div>
        <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-2">Amount</label>
        <Input
          value={state.amount}
          onChange={e => onChange('amount', e.target.value)}
          placeholder="0.00"
          symbol={symbol}
          disabled={state.loading}
        />
      </div>

      <div>
        <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-2">From</label>
        <Select
          value={state.from}
          onChange={e => onChange('from', e.target.value)}
          options={fromOptions}
          disabled={state.loading}
        />
      </div>

      <button
        type="button"
        onClick={onSwap}
        disabled={state.loading}
        className="w-full sm:w-auto mx-auto sm:mx-0 flex items-center justify-center gap-2 px-4 py-3 bg-gray-100 border border-gray-300 rounded-xl text-gray-600 hover:bg-primary/10 hover:border-primary hover:text-primary transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-primary/25"
        aria-label="Swap units"
      >
        <SwapIcon className="w-5 h-5" rotated />
      </button>

      <div>
        <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-2">To</label>
        <Select
          value={state.to}
          onChange={e => onChange('to', e.target.value)}
          options={toOptions}
          disabled={state.loading}
        />
      </div>

      <button
        type="submit"
        disabled={state.loading}
        className="w-full flex items-center justify-center gap-2 px-4 py-4 text-base font-semibold text-white bg-primary hover:bg-primary-hover rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-primary/25"
      >
        <span>{state.loading ? 'Converting…' : 'Convert'}</span>
        <ArrowIcon className="w-5 h-5" />
      </button>

      {state.error && (
        <div className="flex items-center justify-center px-4 py-3 text-sm font-medium text-red-500 bg-red-100 border border-red-200 rounded-xl" role="alert">
          {state.error}
        </div>
      )}

      {state.result && (
        <div className="flex items-center justify-center px-5 py-4 text-lg font-semibold mono text-accent bg-green-50 border border-green-200 rounded-xl animate-fade-in" role="status">
          {state.result}
        </div>
      )}
    </form>
  );
}

export default function Home() {
  const [activeTab, setActiveTab] = useState<ConverterType>('currency');
  const [states, setStates] = useState<Record<ConverterType, ConverterState>>(INITIAL_STATE);
  const [cryptosLoaded, setCryptosLoaded] = useState(false);

  useEffect(() => {
    async function loadCryptos() {
      try {
        const res = await fetch(`${API_BASE}/api/cryptos`);
        if (res.ok) {
          const data = await res.json();
          const dynamicCryptos = Object.entries(data).map(([id, sym]) => ({ id, symbol: sym }));
          // Could merge with static list, but static is fine for now
        }
      } catch {}
      setCryptosLoaded(true);
    }
    loadCryptos();
  }, []);

  const handleChange = useCallback((type: ConverterType, field: keyof ConverterState, value: string) => {
    setStates(prev => ({ ...prev, [type]: { ...prev[type], [field]: value, result: null, error: null } }));
  }, []);

  const handleSwap = useCallback((type: ConverterType) => {
    setStates(prev => {
      const s = prev[type];
      return {
        ...prev,
        [type]: {
          ...s,
          from: s.to,
          to: s.from,
          result: null,
          error: null
        }
      };
    });
  }, []);

  const handleConvert = useCallback(async (type: ConverterType) => {
    const s = states[type];
    if (!s.amount || Number(s.amount) < 0) {
      setStates(prev => ({ ...prev, [type]: { ...prev[type], error: 'Please enter a valid amount.' } }));
      return;
    }
    if (s.from === s.to) {
      setStates(prev => ({ ...prev, [type]: { ...prev[type], error: 'Please select different units.' } }));
      return;
    }

    setStates(prev => ({ ...prev, [type]: { ...prev[type], loading: true, error: null } }));

    try {
      const res = await fetch(`${API_BASE}/api/convert/${type}?from=${encodeURIComponent(s.from)}&to=${encodeURIComponent(s.to)}&amount=${encodeURIComponent(s.amount)}`);
      const data = await res.json();

      if (!res.ok) {
        setStates(prev => ({ ...prev, [type]: { ...prev[type], loading: false, error: data.error || 'Conversion failed.' } }));
        return;
      }

      let formatted: string;
      if (type === 'currency') {
        const fromSym = CURRENCY_SYMBOLS[s.from] || '';
        const toSym = CURRENCY_SYMBOLS[s.to] || '';
        formatted = `${fromSym}${Number(data.amount).toLocaleString()} = ${toSym}${Number(data.converted).toLocaleString(undefined, { maximumFractionDigits: 4 })}`;
      } else if (type === 'crypto') {
        const fromSym = CRYPTO_SYMBOLS[s.from] || '';
        const toSym = CRYPTO_SYMBOLS[s.to] || '';
        formatted = `${fromSym}${Number(data.amount).toLocaleString()} = ${toSym}${Number(data.converted).toLocaleString(undefined, { maximumFractionDigits: 8 })}`;
      } else {
        formatted = `${Number(data.amount).toLocaleString()} ${s.from} = ${Number(data.converted).toLocaleString(undefined, { maximumFractionDigits: 6 })} ${s.to}`;
      }

      setStates(prev => ({ ...prev, [type]: { ...prev[type], loading: false, result: formatted } }));
    } catch {
      setStates(prev => ({ ...prev, [type]: { ...prev[type], loading: false, error: 'Could not reach conversion service.' } }));
    }
  }, [states]);

  return (
    <main className="w-full max-w-xl sm:max-w-2xl">
      <header className="text-center mb-8">
        <div className="inline-flex items-center gap-3 mb-2">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-white">
            <CurrencyIcon className="w-5 h-5" />
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-950 tracking-tight">Convertly</h1>
        </div>
        <p className="text-lg font-medium text-gray-500">Currency · Crypto · Energy · Rate</p>
      </header>

      <nav className="flex gap-1 bg-white p-1 rounded-2xl border border-gray-200 shadow-sm mb-6 overflow-x-auto no-scrollbar" role="tablist" aria-label="Converter types">
        {(Object.keys(TAB_CONFIG) as ConverterType[]).map(tab => {
          const config = TAB_CONFIG[tab];
          const isActive = activeTab === tab;
          return (
            <button
              key={tab}
              role="tab"
              aria-selected={isActive}
              aria-controls={`panel-${tab}`}
              id={`tab-${tab}`}
              onClick={() => setActiveTab(tab)}
              className={`flex items-center justify-center gap-2 min-w-[80px] sm:min-w-[100px] px-4 py-3 text-sm font-semibold rounded-xl transition-all duration-150 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-primary/25 ${
                isActive
                  ? 'text-white bg-primary shadow-sm'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
              }`}
            >
              <config.icon className="w-5 h-5" />
              <span className="hidden sm:inline">{config.label}</span>
            </button>
          );
        })}
      </nav>

      <section className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 sm:p-8 animate-fade-in">
        <ConverterPanel
          type={activeTab}
          state={states[activeTab]}
          onChange={(field, value) => handleChange(activeTab, field, value)}
          onConvert={() => handleConvert(activeTab)}
          onSwap={() => handleSwap(activeTab)}
        />
      </section>

      <footer className="mt-6 text-center">
        <p className="text-xs font-normal text-gray-500 leading-relaxed">
          Rates: ECB (Currency) · CoinGecko (Crypto) · SI Standards (Energy/Rate)
        </p>
      </footer>

      <style jsx>{`
        @keyframes fade-in {
          from { opacity: 0; transform: translateY(8px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in { animation: fade-in 0.2s ease; }
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </main>
  );
}