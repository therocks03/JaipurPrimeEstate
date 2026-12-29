'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRightLeft,
  Calculator,
  MessageCircle,
  Printer,
  RotateCcw,
} from 'lucide-react';

const WA_ORIGIN = 'ht' + 'tps://wa.me';
const SITE_URL = 'ht' + 'tps://www.jaipurprimeestate.com';

const inr = (value: number) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Number.isFinite(value) ? Math.round(value) : 0);

const num = (value: number, digits = 2) =>
  new Intl.NumberFormat('en-IN', {
    maximumFractionDigits: digits,
  }).format(Number.isFinite(value) ? value : 0);

const inputCls =
  'w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F4] border border-stone-300 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#D4AF37]/80';

export default function PlotCalculatorClient() {
  const [plotAreaSqYd, setPlotAreaSqYd] = useState(120);
  const [ratePerSqYd, setRatePerSqYd] = useState(25000);
  const [plcPct, setPlcPct] = useState(0);
  const [devChargePerSqYd, setDevChargePerSqYd] = useState(0);

  // Indicative editable percentages (verify exact current slabs before registry)
  const [stampDutyPct, setStampDutyPct] = useState(6);
  const [surchargePct, setSurchargePct] = useState(30);
  const [registrationPct, setRegistrationPct] = useState(1);
  const [miscBuffer, setMiscBuffer] = useState(25000);

  // Loan planner
  const [useLoan, setUseLoan] = useState(true);
  const [ltvPct, setLtvPct] = useState(70);
  const [interestRate, setInterestRate] = useState(8.75);
  const [tenureYears, setTenureYears] = useState(15);

  // Area converter
  const [convertSqYd, setConvertSqYd] = useState(100);

  const calc = useMemo(() => {
    const area = Math.max(0, plotAreaSqYd);
    const rate = Math.max(0, ratePerSqYd);
    const plc = Math.max(0, plcPct);
    const dev = Math.max(0, devChargePerSqYd);

    const basePlotCost = area * rate;
    const plcAmount = basePlotCost * (plc / 100);
    const devAmount = area * dev;
    const agreementValue = basePlotCost + plcAmount + devAmount;

    const stampDutyAmt = agreementValue * (Math.max(0, stampDutyPct) / 100);
    const surchargeAmt = stampDutyAmt * (Math.max(0, surchargePct) / 100);
    const registrationAmt = agreementValue * (Math.max(0, registrationPct) / 100);
    const totalGovtCharges = stampDutyAmt + surchargeAmt + registrationAmt;

    const buffer = Math.max(0, miscBuffer);
    const allInCost = agreementValue + totalGovtCharges + buffer;

    const clampedLtv = Math.min(90, Math.max(0, ltvPct));
    const loanPrincipal = useLoan ? agreementValue * (clampedLtv / 100) : 0;
    const downPayment = agreementValue - loanPrincipal;
    const upfrontCash = downPayment + totalGovtCharges + buffer;

    const monthlyRate = Math.max(0, interestRate) / 12 / 100;
    const months = Math.max(0, Math.round(tenureYears * 12));
    let emi = 0;
    if (loanPrincipal > 0 && months > 0) {
      if (monthlyRate === 0) {
        emi = loanPrincipal / months;
      } else {
        const factor = Math.pow(1 + monthlyRate, months);
        emi = (loanPrincipal * monthlyRate * factor) / (factor - 1);
      }
    }
    const totalLoanPayable = emi * months;
    const totalInterest = Math.max(0, totalLoanPayable - loanPrincipal);

    return {
      basePlotCost,
      plcAmount,
      devAmount,
      agreementValue,
      stampDutyAmt,
      surchargeAmt,
      registrationAmt,
      totalGovtCharges,
      buffer,
      allInCost,
      loanPrincipal,
      downPayment,
      upfrontCash,
      emi,
      totalInterest,
    };
  }, [
    plotAreaSqYd,
    ratePerSqYd,
    plcPct,
    devChargePerSqYd,
    stampDutyPct,
    surchargePct,
    registrationPct,
    miscBuffer,
    useLoan,
    ltvPct,
    interestRate,
    tenureYears,
  ]);

  const handleReset = () => {
    setPlotAreaSqYd(120);
    setRatePerSqYd(25000);
    setPlcPct(0);
    setDevChargePerSqYd(0);
    setStampDutyPct(6);
    setSurchargePct(30);
    setRegistrationPct(1);
    setMiscBuffer(25000);
    setUseLoan(true);
    setLtvPct(70);
    setInterestRate(8.75);
    setTenureYears(15);
  };

  const waHref = useMemo(() => {
    const lines = [
      'Hi Mr. Kedar Kholiya, I prepared this indicative Jaipur plot estimate:',
      `- Plot Size: ${num(plotAreaSqYd, 1)} sq. yd. (${num(plotAreaSqYd * 9, 0)} sq. ft.)`,
      `- Base Rate: ${inr(ratePerSqYd)} / sq. yd.`,
      `- Agreement Value: ${inr(calc.agreementValue)}`,
      `- Est. Registry & Stamp Buffer: ${inr(calc.totalGovtCharges)}`,
      `- Est. Total All-In Cost: ${inr(calc.allInCost)}`,
      useLoan
        ? `- Loan Plan (${ltvPct}% LTV, ${interestRate}%, ${tenureYears} yrs): ~${inr(calc.emi)}/month · Upfront Cash: ~${inr(calc.upfrontCash)}`
        : `- Cash Purchase (no loan)`,
      `Calculator: ${SITE_URL}/calculator`,
      'Please suggest matching JDA/RERA approved plots around this budget.',
    ];
    return `${WA_ORIGIN}/917054133390?text=${encodeURIComponent(lines.join('\n'))}`;
  }, [plotAreaSqYd, ratePerSqYd, calc, useLoan, ltvPct, interestRate, tenureYears]);

  const safeConv = Math.max(0, convertSqYd);

  return (
    <div className="space-y-10">
      <style>{'@page { size: A4 portrait; margin: 12mm; } @media print { body { background: #ffffff !important; } }'}</style>

      <div className="grid lg:grid-cols-12 gap-8 items-start">
        {/* LEFT: Editable Inputs */}
        <div className="lg:col-span-7 space-y-6 print:hidden">
          {/* Plot Pricing */}
          <section className="rounded-2xl border border-stone-200 bg-white p-6 space-y-5 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-semibold text-slate-900 inline-flex items-center gap-2">
                <Calculator className="w-4 h-4 text-[#9A7418]" />
                Plot Pricing Details
              </h2>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-[#8C6812] transition"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset
              </button>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Plot Size (Sq. Yd. / Gaj)
                </label>
                <input
                  type="number"
                  min={0}
                  step="1"
                  value={plotAreaSqYd}
                  onChange={(e) => setPlotAreaSqYd(Number(e.target.value) || 0)}
                  className={inputCls}
                />
                <p className="text-[11px] text-slate-500 mt-1">
                  ≈ {num(Math.max(0, plotAreaSqYd) * 9, 0)} sq. ft.
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Rate per Sq. Yd. (₹)
                </label>
                <input
                  type="number"
                  min={0}
                  step="500"
                  value={ratePerSqYd}
                  onChange={(e) => setRatePerSqYd(Number(e.target.value) || 0)}
                  className={inputCls}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  PLC / Corner Charge (%)
                </label>
                <input
                  type="number"
                  min={0}
                  max={50}
                  step="0.5"
                  value={plcPct}
                  onChange={(e) => setPlcPct(Number(e.target.value) || 0)}
                  className={inputCls}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Development Charge (₹ / Sq. Yd.)
                </label>
                <input
                  type="number"
                  min={0}
                  step="100"
                  value={devChargePerSqYd}
                  onChange={(e) => setDevChargePerSqYd(Number(e.target.value) || 0)}
                  className={inputCls}
                />
              </div>
            </div>
          </section>

          {/* Editable Registry / Stamp Duty Assumptions */}
          <section className="rounded-2xl border border-stone-200 bg-white p-6 space-y-4 shadow-sm">
            <div>
              <h2 className="text-lg font-semibold text-slate-900">
                Registry &amp; Misc. Cost Estimates (Editable)
              </h2>
              <p className="text-xs text-slate-600 mt-1">
                Actual stamp duty, surcharge/cess, and DLC valuation vary by buyer category,
                location, and current Rajasthan rules—edit these percentages to match your quote.
              </p>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Stamp Duty (% of Value)
                </label>
                <input
                  type="number"
                  min={0}
                  max={20}
                  step="0.25"
                  value={stampDutyPct}
                  onChange={(e) => setStampDutyPct(Number(e.target.value) || 0)}
                  className={inputCls}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Surcharge / Cess (% of Stamp Duty)
                </label>
                <input
                  type="number"
                  min={0}
                  max={60}
                  step="1"
                  value={surchargePct}
                  onChange={(e) => setSurchargePct(Number(e.target.value) || 0)}
                  className={inputCls}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Registration Fee (% of Value)
                </label>
                <input
                  type="number"
                  min={0}
                  max={5}
                  step="0.1"
                  value={registrationPct}
                  onChange={(e) => setRegistrationPct(Number(e.target.value) || 0)}
                  className={inputCls}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Legal / Deed / Misc. Buffer (₹)
                </label>
                <input
                  type="number"
                  min={0}
                  step="5000"
                  value={miscBuffer}
                  onChange={(e) => setMiscBuffer(Number(e.target.value) || 0)}
                  className={inputCls}
                />
              </div>
            </div>
          </section>

          {/* Plot Loan EMI Planner */}
          <section className="rounded-2xl border border-stone-200 bg-white p-6 space-y-4 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-semibold text-slate-900">Plot Loan &amp; EMI Planner</h2>
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={useLoan}
                  onChange={(e) => setUseLoan(e.target.checked)}
                  className="accent-[#D4AF37]"
                />
                Include loan calculation
              </label>
            </div>

            {useLoan && (
              <div className="grid sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Loan Share / LTV (%)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={90}
                    step="5"
                    value={ltvPct}
                    onChange={(e) => setLtvPct(Number(e.target.value) || 0)}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Interest Rate (% p.a.)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={25}
                    step="0.25"
                    value={interestRate}
                    onChange={(e) => setInterestRate(Number(e.target.value) || 0)}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Tenure (Years)
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={30}
                    step="1"
                    value={tenureYears}
                    onChange={(e) => setTenureYears(Number(e.target.value) || 1)}
                    className={inputCls}
                  />
                </div>
              </div>
            )}
          </section>
        </div>

        {/* RIGHT: Live Indicative Cost Sheet */}
        <aside className="lg:col-span-5 lg:sticky lg:top-24 print:static">
          <div className="rounded-2xl border border-[#D4AF37]/50 bg-white p-6 space-y-5 shadow-sm print:border-stone-300">
            <div className="border-b border-stone-200 pb-4">
              <p className="text-[11px] uppercase tracking-[0.2em] text-[#9A7418] font-semibold">
                Jaipur PrimeEstate · Estimate
              </p>
              <h2 className="text-xl font-semibold text-slate-900 mt-1">
                Indicative All-In Cost Sheet
              </h2>
              <p className="text-xs text-slate-600 mt-0.5">
                {num(Math.max(0, plotAreaSqYd), 1)} sq. yd. × {inr(ratePerSqYd)} / sq. yd.
              </p>
            </div>

            <dl className="space-y-2.5 text-sm">
              <div className="flex items-center justify-between gap-2">
                <dt className="text-slate-600">Base Plot Cost</dt>
                <dd className="font-medium text-slate-900">{inr(calc.basePlotCost)}</dd>
              </div>
              {calc.plcAmount > 0 && (
                <div className="flex items-center justify-between gap-2">
                  <dt className="text-slate-600">PLC / Corner ({plcPct}%)</dt>
                  <dd className="font-medium text-slate-900">{inr(calc.plcAmount)}</dd>
                </div>
              )}
              {calc.devAmount > 0 && (
                <div className="flex items-center justify-between gap-2">
                  <dt className="text-slate-600">Development Charges</dt>
                  <dd className="font-medium text-slate-900">{inr(calc.devAmount)}</dd>
                </div>
              )}
              <div className="flex items-center justify-between gap-2 pt-2 border-t border-stone-200">
                <dt className="font-semibold text-slate-900">Agreement Value</dt>
                <dd className="font-semibold text-slate-900">{inr(calc.agreementValue)}</dd>
              </div>

              <div className="flex items-center justify-between gap-2 text-xs">
                <dt className="text-slate-600">Est. Stamp Duty ({stampDutyPct}%)</dt>
                <dd className="text-slate-800">{inr(calc.stampDutyAmt)}</dd>
              </div>
              <div className="flex items-center justify-between gap-2 text-xs">
                <dt className="text-slate-600">
                  Est. Surcharge ({surchargePct}% of stamp duty)
                </dt>
                <dd className="text-slate-800">{inr(calc.surchargeAmt)}</dd>
              </div>
              <div className="flex items-center justify-between gap-2 text-xs">
                <dt className="text-slate-600">Est. Registration Fee ({registrationPct}%)</dt>
                <dd className="text-slate-800">{inr(calc.registrationAmt)}</dd>
              </div>
              <div className="flex items-center justify-between gap-2 text-xs">
                <dt className="text-slate-600">Legal / Misc. Buffer</dt>
                <dd className="text-slate-800">{inr(calc.buffer)}</dd>
              </div>

              <div className="rounded-xl bg-[#FAF8F4] border border-[#D4AF37]/40 p-4 mt-3 flex items-center justify-between gap-2">
                <dt className="text-sm font-semibold text-slate-900">Est. Total All-In Cost</dt>
                <dd className="text-xl font-bold text-[#8C6812]">{inr(calc.allInCost)}</dd>
              </div>
            </dl>

            {useLoan && (
              <div className="rounded-xl bg-[#F4F0E8] border border-stone-200 p-4 space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-900">Estimated Monthly EMI</span>
                  <span className="text-base font-bold text-slate-900">{inr(calc.emi)} / mo</span>
                </div>
                <div className="flex items-center justify-between text-slate-600">
                  <span>Loan Amount ({ltvPct}% of Agreement)</span>
                  <span className="text-slate-800 font-medium">{inr(calc.loanPrincipal)}</span>
                </div>
                <div className="flex items-center justify-between text-slate-600">
                  <span>Upfront Cash (Down + Registry + Buffer)</span>
                  <span className="text-slate-900 font-semibold">{inr(calc.upfrontCash)}</span>
                </div>
                <div className="flex items-center justify-between text-slate-600">
                  <span>Total Interest ({tenureYears} yrs)</span>
                  <span className="text-slate-800">{inr(calc.totalInterest)}</span>
                </div>
              </div>
            )}

            <div className="space-y-2.5 print:hidden">
              <a
                href={waHref}
                target="_blank"
                rel="noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-800 text-xs font-semibold hover:bg-emerald-100 transition"
              >
                <MessageCircle className="w-4 h-4" />
                Send Budget on WhatsApp (+91 7054133390)
              </a>

              <button
                type="button"
                onClick={() => window.print()}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-gradient-to-r from-[#E5C76B] to-[#C49B2A] text-[#07090D] text-xs font-semibold hover:brightness-105 transition"
              >
                <Printer className="w-4 h-4" />
                Print / Save Cost Sheet PDF
              </button>
            </div>

            <p className="text-[11px] text-slate-500 leading-relaxed">
              Indicative planning estimate only. Verify current Rajasthan stamp duty, surcharge,
              concessions, DLC rates, and lender plot-loan eligibility before registry.
            </p>
          </div>
        </aside>
      </div>

      {/* Jaipur Land Area Converter */}
      <section className="rounded-2xl border border-stone-200 bg-white p-6 space-y-4 shadow-sm print:hidden">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-semibold text-slate-900 inline-flex items-center gap-2">
              <ArrowRightLeft className="w-4 h-4 text-[#9A7418]" />
              Quick Plot Area Converter (Jaipur Units)
            </h2>
            <p className="text-xs text-slate-600 mt-0.5">
              Convert sq. yd. (gaj) instantly into sq. ft., sq. m., and approx. Rajasthan pucca
              bigha.
            </p>
          </div>
          <Link
            href="/property"
            className="text-xs font-semibold text-[#8C6812] hover:underline"
          >
            Browse Active Plots
          </Link>
        </div>

        <div className="grid sm:grid-cols-4 gap-4 items-end">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Enter Sq. Yd. (Gaj)
            </label>
            <input
              type="number"
              min={0}
              step="1"
              value={convertSqYd}
              onChange={(e) => setConvertSqYd(Number(e.target.value) || 0)}
              className={inputCls}
            />
          </div>
          <div className="rounded-xl border border-stone-200 bg-[#FAF8F4] p-3.5">
            <p className="text-[10px] uppercase tracking-wider text-slate-500 font-semibold">
              Square Feet
            </p>
            <p className="text-base font-semibold text-slate-900 mt-0.5">
              {num(safeConv * 9, 2)} sq. ft.
            </p>
          </div>
          <div className="rounded-xl border border-stone-200 bg-[#FAF8F4] p-3.5">
            <p className="text-[10px] uppercase tracking-wider text-slate-500 font-semibold">
              Square Meters
            </p>
            <p className="text-base font-semibold text-slate-900 mt-0.5">
              {num(safeConv * 0.83612736, 2)} sq. m.
            </p>
          </div>
          <div className="rounded-xl border border-stone-200 bg-[#FAF8F4] p-3.5">
            <p className="text-[10px] uppercase tracking-wider text-slate-500 font-semibold">
              Approx. Pucca Bigha
            </p>
            <p className="text-base font-semibold text-[#8C6812] mt-0.5">
              {num(safeConv / 3025, 4)} bigha
            </p>
          </div>
        </div>
        <p className="text-[11px] text-slate-500">
          *Uses standard ~3,025 sq. yd. per pucca bigha; local kuccha bigha measurements differ by
          district—verify exact revenue measurements in the patta or jamabandi.
        </p>
      </section>
    </div>
  );
}