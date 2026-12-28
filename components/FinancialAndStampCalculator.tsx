'use client';

import { useMemo, useState } from 'react';
import { Calculator, MessageCircle } from 'lucide-react';

function formatInr(amount: number) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Math.round(amount));
}

type BuyerCategory = 'male' | 'joint' | 'female';

// Indicative baseline assumptions for quick planning; verify final circle rates & surcharges with sub-registrar.
const STAMP_RATES: Record<BuyerCategory, { stamp: number; reg: number; label: string }> = {
  male: { stamp: 0.06, reg: 0.01, label: 'Male (~6% + ~1%)' },
  joint: { stamp: 0.055, reg: 0.01, label: 'Joint (~5.5% + ~1%)' },
  female: { stamp: 0.05, reg: 0.01, label: 'Female (~5% + ~1%)' },
};

export default function FinancialAndStampCalculator() {
  const [priceLakhs, setPriceLakhs] = useState(25);
  const [downPct, setDownPct] = useState(30);
  const [ratePct, setRatePct] = useState(9.0);
  const [tenureYears, setTenureYears] = useState(15);
  const [buyerType, setBuyerType] = useState<BuyerCategory>('female');

  const calc = useMemo(() => {
    const plotPrice = priceLakhs * 100000;
    const downPayment = (plotPrice * downPct) / 100;
    const loanAmount = Math.max(0, plotPrice - downPayment);
    const monthlyRate = ratePct / 12 / 100;
    const months = tenureYears * 12;

    const emi =
      monthlyRate > 0 && months > 0
        ? (loanAmount * monthlyRate * Math.pow(1 + monthlyRate, months)) /
          (Math.pow(1 + monthlyRate, months) - 1)
        : loanAmount / Math.max(1, months);

    const totalPayable = emi * months;
    const totalInterest = Math.max(0, totalPayable - loanAmount);
    const rates = STAMP_RATES[buyerType];
    const stampDuty = plotPrice * rates.stamp;
    const regFee = plotPrice * rates.reg;
    const cashOnRegistry = downPayment + stampDuty + regFee;
    const principalShare = totalPayable > 0 ? (loanAmount / totalPayable) * 100 : 100;

    return {
      plotPrice,
      downPayment,
      loanAmount,
      emi,
      totalInterest,
      stampDuty,
      regFee,
      cashOnRegistry,
      principalShare,
    };
  }, [priceLakhs, downPct, ratePct, tenureYears, buyerType]);

  const waSummary = encodeURIComponent(
    `Hi Jaipur PrimeEstate, I ran the plot calculator:\n- Plot Budget: ~Rs. ${priceLakhs} Lakh\n- Down Payment: ${downPct}% (${formatInr(calc.downPayment)})\n- Est. Loan EMI: ~${formatInr(calc.emi)}/mo (${tenureYears} yrs @ ${ratePct}%)\n- Buyer Category: ${buyerType.toUpperCase()}\nPlease share matching JDA approved plots.`
  );

  return (
    <section id="calculator" className="max-w-7xl mx-auto px-4 sm:px-6 py-20 border-t border-stone-200">
      <div className="mb-10 max-w-2xl">
        <p className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.2em] text-[#9A7418] font-semibold">
          <Calculator className="w-3.5 h-3.5"/>
          Smart Capital Planner
        </p>
        <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight text-slate-900 mt-2">
          Plot Loan EMI &amp; Registry Estimator
        </h2>
        <p className="text-sm text-slate-600 mt-2">
          Model down payment, monthly EMI, and approximate registry cash upfront before visiting a site.
        </p>
      </div>

      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* Controls */}
        <div className="lg:col-span-7 rounded-2xl border border-stone-200 bg-[#F4F0E8] backdrop-blur-xl p-6 space-y-6">
          <div>
            <div className="flex justify-between text-sm mb-2">
              <span className="text-slate-700">Plot Value</span>
              <span className="font-semibold text-[#8C6812]">Rs. {priceLakhs} Lakh</span>
            </div>
            <input
              type="range"
              min={5}
              max={150}
              step={1}
              value={priceLakhs}
              onChange={(e) => setPriceLakhs(Number(e.target.value))}
              className="w-full accent-[#D4AF37]"
            />
          </div>

          <div>
            <div className="flex justify-between text-sm mb-2">
              <span className="text-slate-700">Down Payment ({downPct}%)</span>
              <span className="font-semibold text-slate-900">{formatInr(calc.downPayment)}</span>
            </div>
            <input
              type="range"
              min={20}
              max={75}
              step={5}
              value={downPct}
              onChange={(e) => setDownPct(Number(e.target.value))}
              className="w-full accent-[#D4AF37]"
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-6">
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-slate-700">Est. Interest Rate</span>
                <span className="font-semibold text-slate-900">{ratePct.toFixed(1)}% p.a.</span>
              </div>
              <input
                type="range"
                min={7.5}
                max={13}
                step={0.1}
                value={ratePct}
                onChange={(e) => setRatePct(Number(e.target.value))}
                className="w-full accent-[#D4AF37]"
              />
            </div>

            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-slate-700">Loan Tenure</span>
                <span className="font-semibold text-slate-900">{tenureYears} Years</span>
              </div>
              <input
                type="range"
                min={5}
                max={20}
                step={1}
                value={tenureYears}
                onChange={(e) => setTenureYears(Number(e.target.value))}
                className="w-full accent-[#D4AF37]"
              />
            </div>
          </div>

          <div>
            <span className="block text-xs uppercase tracking-wider text-slate-600 mb-2">
              Buyer Category (Indicative Rajasthan Stamp Duty)
            </span>
            <div className="grid sm:grid-cols-3 gap-2.5">
              {(['male', 'joint', 'female'] as BuyerCategory[]).map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setBuyerType(key)}
                  className={`px-3 py-2.5 rounded-xl text-xs font-medium border transition ${
                    buyerType === key
                      ? 'bg-[#D4AF37]/20 border-[#D4AF37] text-[#8C6812]'
                      : 'bg-white border-stone-200 text-slate-700 hover:border-white/25'
                  }`}
                >
                  {STAMP_RATES[key].label}
                </button>
              ))}
            </div>
          </div>

          <p className="text-[11px] text-slate-500 leading-relaxed">
            Figures are indicative planning estimates only—actual Rajasthan stamp duty, surcharges, DLC valuation,
            and bank loan LTV/interest rates should be confirmed with your lender and sub-registrar before registry.
          </p>
        </div>

        {/* Summary Output */}
        <div className="lg:col-span-5 rounded-2xl border border-[#D4AF37]/30 bg-gradient-to-b from-[#131822] to-[#0A0D13] p-6 space-y-5">
          <div>
            <span className="text-xs uppercase tracking-widest text-slate-600">Estimated Monthly EMI</span>
            <p className="text-4xl font-semibold text-slate-900 mt-1 tracking-tight">
              {formatInr(calc.emi)}
              <span className="text-sm font-normal text-slate-600"> / mo</span>
            </p>
          </div>

          <div>
            <div className="flex justify-between text-[11px] text-slate-600 mb-1.5">
              <span>Loan Principal ({Math.round(calc.principalShare)}%)</span>
              <span>Total Interest ({Math.round(100 - calc.principalShare)}%)</span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-stone-100 overflow-hidden flex">
              <div
                className="h-full bg-gradient-to-r from-[#D4AF37] to-[#E5C76B]"
                style={{ width: `${calc.principalShare}%` }}
              />
              <div
                className="h-full bg-sky-400/70"
                style={{ width: `${100 - calc.principalShare}%` }}
              />
            </div>
          </div>

          <div className="space-y-3 text-sm pt-2 border-t border-stone-200">
            <div className="flex justify-between">
              <span className="text-slate-600">Estimated Loan Amount</span>
              <span className="text-slate-900 font-medium">{formatInr(calc.loanAmount)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600">Total Interest Payable</span>
              <span className="text-sky-700 font-medium">{formatInr(calc.totalInterest)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600">Est. Stamp Duty</span>
              <span className="text-slate-900 font-medium">{formatInr(calc.stampDuty)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600">Est. Registration Fee</span>
              <span className="text-slate-900 font-medium">{formatInr(calc.regFee)}</span>
            </div>
            <div className="flex justify-between pt-3 border-t border-stone-200 text-base">
              <span className="text-[#8C6812] font-semibold">Est. Cash on Registry Day</span>
              <span className="text-[#8C6812] font-semibold">{formatInr(calc.cashOnRegistry)}</span>
            </div>
          </div>

          <a
            href={`https://wa.me/917054133390?text=${waSummary}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex w-full items-center justify-center gap-2 py-3 rounded-xl bg-[#D4AF37] text-[#07090D] text-sm font-semibold hover:bg-[#E5C76B] transition"
          >
            <MessageCircle className="w-4 h-4"/>
            Get Plots Matching This Budget
          </a>
        </div>
      </div>
    </section>
  );
}