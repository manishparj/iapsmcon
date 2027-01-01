import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  Info,
  RefreshCw,
} from 'lucide-react';
import {
  CONFERENCE_CODE_KEY,
  FeeStructureHttpError,
  fetchFeeStructureData,
  formatAmount,
  formatDate,
  formatSize,
  formatSlabRange,
  type Currency,
  type FeeStructureResponse,
  type FeeStructureRow,
} from '../utils/registrationApi';

export function FeeStructurePanel() {
  const [data, setData] = useState<FeeStructureResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [errorStatus, setErrorStatus] = useState<number | null>(null);
  const [currencyFilter, setCurrencyFilter] = useState<'ALL' | Currency>('ALL');
  const [reloadKey, setReloadKey] = useState(0);

  const handleRefresh = useCallback(() => {
    setReloadKey((prev) => prev + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setErrorMsg('');
    setErrorStatus(null);

    fetchFeeStructureData(controller.signal)
      .then((res) => {
        setData(res);
        if (res.conference_code) {
          try {
            window.localStorage.setItem(CONFERENCE_CODE_KEY, res.conference_code);
          } catch {
            // Ignore storage errors in restricted iframes
          }
        }
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        if (err instanceof FeeStructureHttpError) {
          setErrorStatus(err.status);
          if (err.status === 401 || err.status === 403) {
            setErrorMsg(
              'The fee structure server requires authorization right now (HTTP ' +
                err.status +
                '). Please sign in to the API session in this browser or try again later.',
            );
          } else {
            setErrorMsg(err.message);
          }
        } else if (err instanceof Error) {
          setErrorMsg(
            `Unable to fetch live fee structure (${err.message}). Please check your connection and retry.`,
          );
        } else {
          setErrorMsg('Unable to fetch live fee structure. Please retry.');
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [reloadKey]);

  const timeZone = data?.timezone || 'Asia/Kolkata';

  const supportedCurrencies = useMemo<Currency[]>(() => {
    if (!data) return [];
    if (Array.isArray(data.supported_currencies) && data.supported_currencies.length > 0) {
      return data.supported_currencies;
    }
    const found = new Set<Currency>();
    data.rows.forEach((row) => found.add(row.currency));
    return Array.from(found);
  }, [data]);

  const groupedSections = useMemo(() => {
    if (!data) return [];
    const rowByCode = new Map<string, FeeStructureRow>();
    data.rows.forEach((row) => rowByCode.set(row.code, row));

    return data.groups
      .map((group) => {
        const orderedRows =
          Array.isArray(group.row_codes) && group.row_codes.length > 0
            ? group.row_codes
                .map((code) => rowByCode.get(code))
                .filter((r): r is FeeStructureRow => Boolean(r))
            : data.rows.filter((r) => r.group_code === group.code);

        const filteredRows =
          currencyFilter === 'ALL'
            ? orderedRows
            : orderedRows.filter((r) => r.currency === currencyFilter);

        return {
          code: group.code,
          label: group.label,
          rows: filteredRows,
        };
      })
      .filter((section) => section.rows.length > 0);
  }, [data, currencyFilter]);

  const maxProofBytes = useMemo(() => {
    if (!data) return null;
    const proofRow = data.rows.find(
      (r) => r.requires_student_proof && typeof r.student_proof_max_bytes === 'number',
    );
    return proofRow?.student_proof_max_bytes ?? null;
  }, [data]);

  const activeSlabLabels = useMemo(() => {
    if (!data) return [];
    const fromSlabs = data.slabs.filter((s) => s.is_current).map((s) => s.label);
    if (fromSlabs.length > 0) return fromSlabs;
    return data.current_slab_codes ?? [];
  }, [data]);

  return (
    <div id="fees" className="scroll-mt-32 space-y-6 font-readable">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E0D8C8] pb-4">
        <div className="space-y-1">
          <p className="text-xs uppercase tracking-wider text-[#B07C25] font-bold">
            Registration
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold text-[#171A21]">
            Guidelines &amp; Fee Structure
          </h2>
          {data?.conference_title && (
            <p className="text-xs sm:text-sm text-[#525866]">{data.conference_title}</p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {supportedCurrencies.length > 1 && (
            <div
              role="group"
              aria-label="Filter fees by currency"
              className="inline-flex items-center p-1 bg-[#EFEAE0] border border-[#E0D8C8] rounded-lg"
            >
              {(['ALL', ...supportedCurrencies] as const).map((cur) => {
                const selected = currencyFilter === cur;
                return (
                  <button
                    key={cur}
                    type="button"
                    onClick={() => setCurrencyFilter(cur)}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                      selected
                        ? 'bg-[#183D7A] text-white shadow-sm'
                        : 'text-[#3E434E] hover:text-[#171A21]'
                    }`}
                  >
                    {cur === 'ALL' ? 'All' : cur}
                  </button>
                );
              })}
            </div>
          )}

          <button
            type="button"
            onClick={handleRefresh}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#183D7A] bg-white border border-[#D8CFBE] hover:border-[#183D7A] rounded-lg transition-colors cursor-pointer disabled:opacity-60"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
            Refresh
          </button>
        </div>
      </div>

      {/* Loading Skeleton */}
      {loading && !data && (
        <div
          aria-live="polite"
          aria-busy="true"
          className="bg-white border border-[#E0D8C8] rounded-xl p-6 space-y-4"
        >
          <p className="text-sm font-medium text-[#525866]">
            Loading latest registration slabs and fees…
          </p>
          <div className="space-y-3 animate-pulse">
            <div className="h-10 bg-[#EFEAE0] rounded-lg w-full" />
            <div className="h-14 bg-[#F5F1E9] rounded-lg w-full" />
            <div className="h-14 bg-[#F5F1E9] rounded-lg w-full" />
            <div className="h-14 bg-[#F5F1E9] rounded-lg w-full" />
            <div className="h-14 bg-[#F5F1E9] rounded-lg w-full" />
          </div>
        </div>
      )}

      {/* Error State (Honest live API failure — no hardcoded fallback data) */}
      {!loading && errorMsg && !data && (
        <div
          role="alert"
          className="bg-white border border-[#E5B8B0] rounded-xl p-6 sm:p-8 space-y-4"
        >
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-[#A84426] shrink-0 mt-0.5" aria-hidden="true" />
            <div className="space-y-1.5">
              <h3 className="text-base sm:text-lg font-bold text-[#171A21]">
                Unable to load live fee structure
                {errorStatus ? ` (HTTP ${errorStatus})` : ''}
              </h3>
              <p className="text-sm text-[#3E434E] leading-relaxed">{errorMsg}</p>
            </div>
          </div>
          <div>
            <button
              type="button"
              onClick={handleRefresh}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-[#183D7A] hover:bg-[#102B59] rounded-lg transition-colors cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" aria-hidden="true" />
              Try Again
            </button>
          </div>
        </div>
      )}

      {/* Live API Content */}
      {data && (
        <div className="space-y-6">
          {/* Refresh error banner if reloading failed while showing prior data */}
          {errorMsg && (
            <div
              role="alert"
              className="bg-[#FDF4F2] border border-[#E5B8B0] rounded-lg px-4 py-3 flex items-start gap-2.5 text-xs sm:text-sm text-[#7A2B15]"
            >
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Testing mode banner when API flags testing_mode */}
          {data.testing_mode && (
            <div className="bg-[#FEF8EB] border border-[#E8C984] rounded-lg px-4 py-3 flex items-start gap-2.5 text-xs sm:text-sm text-[#6B4A0E]">
              <Info className="w-4 h-4 shrink-0 mt-0.5 text-[#B07C25]" aria-hidden="true" />
              <span>
                <strong>Testing Schedule Active:</strong> Fees currently returned by the server are
                marked for testing/demo verification.
              </span>
            </div>
          )}

          {/* Configuration warnings from API if any */}
          {Array.isArray(data.configuration_warnings) && data.configuration_warnings.length > 0 && (
            <div className="bg-[#FDF4F2] border border-[#E5B8B0] rounded-lg px-4 py-3 space-y-1 text-xs sm:text-sm text-[#7A2B15]">
              {data.configuration_warnings.map((warning) => (
                <p key={warning} className="flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{warning}</span>
                </p>
              ))}
            </div>
          )}

          {/* Registration Window & Active Slab Summary */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white border border-[#E0D8C8] rounded-xl p-4 sm:p-5 space-y-1">
              <p className="text-xs font-semibold text-[#525866] inline-flex items-center gap-1.5">
                <CheckCircle2
                  className={`w-4 h-4 ${data.registration_window.is_open ? 'text-[#0E6B6B]' : 'text-[#A84426]'}`}
                  aria-hidden="true"
                />
                Registration Status
              </p>
              <p
                className={`text-lg font-bold ${
                  data.registration_window.is_open ? 'text-[#0E6B6B]' : 'text-[#A84426]'
                }`}
              >
                {data.registration_window.is_open ? 'Open for Registration' : 'Registration Closed'}
              </p>
            </div>

            <div className="bg-white border border-[#E0D8C8] rounded-xl p-4 sm:p-5 space-y-1">
              <p className="text-xs font-semibold text-[#525866] inline-flex items-center gap-1.5">
                <CalendarClock className="w-4 h-4 text-[#183D7A]" aria-hidden="true" />
                Registration Window
              </p>
              <p className="text-sm font-semibold text-[#171A21] leading-snug tabular-nums">
                {formatSlabRange(
                  data.registration_window.opens_at,
                  data.registration_window.closes_at,
                  true,
                  timeZone,
                )}
              </p>
            </div>

            <div className="bg-white border border-[#E0D8C8] rounded-xl p-4 sm:p-5 space-y-1">
              <p className="text-xs font-semibold text-[#525866]">Active Fee Slab</p>
              <p className="text-lg font-bold text-[#183D7A]">
                {activeSlabLabels.length > 0 ? activeSlabLabels.join(', ') : '—'}
              </p>
            </div>
          </div>

          {/* DESKTOP & TABLET: Full Matrix Table (md and up) */}
          <div
            role="region"
            aria-label="Live registration fee schedule"
            tabIndex={0}
            className="hidden md:block bg-white border border-[#E0D8C8] rounded-xl overflow-x-auto shadow-sm"
          >
            <table
              aria-label="IAPSMCON 2028 registration fees"
              className="w-full text-left border-collapse min-w-[780px]"
            >
              <thead>
                <tr className="border-b border-[#E0D8C8] bg-[#FAF8F4] text-xs font-bold text-[#3E434E]">
                  <th scope="col" className="py-4 px-5 align-bottom">
                    Category
                  </th>
                  <th scope="col" className="py-4 px-5 align-bottom">
                    Sub-Category &amp; Eligibility
                  </th>
                  {data.slabs.map((slab) => (
                    <th
                      key={slab.code}
                      scope="col"
                      className={`py-4 px-4 text-right align-bottom whitespace-nowrap border-l border-[#EFEAE0] ${
                        slab.is_current
                          ? 'bg-[#EEF3FB] border-t-2 border-t-[#183D7A]'
                          : ''
                      }`}
                    >
                      <span
                        className={`block text-sm font-bold ${
                          slab.is_current ? 'text-[#183D7A]' : 'text-[#171A21]'
                        }`}
                      >
                        {slab.label}
                      </span>
                      {slab.is_current && (
                        <span className="inline-block mt-1 text-[11px] font-bold text-[#0E6B6B]">
                          Current Slab
                        </span>
                      )}
                      {slab.starts_at && slab.ends_at && (
                        <span className="block font-normal text-[11px] text-[#525866] mt-0.5 tabular-nums">
                          {formatSlabRange(
                            slab.starts_at,
                            slab.ends_at,
                            slab.end_exclusive,
                            timeZone,
                          )}
                        </span>
                      )}
                    </th>
                  ))}
                </tr>
              </thead>

              {groupedSections.map((section) => (
                <tbody
                  key={section.code}
                  className="divide-y divide-[#EFEAE0] border-t border-[#E0D8C8] text-sm"
                >
                  {section.rows.map((row, idx) => (
                    <tr key={row.code} className="hover:bg-[#FCFBF8] transition-colors">
                      {idx === 0 && (
                        <th
                          scope="rowgroup"
                          rowSpan={section.rows.length}
                          className="py-4 px-5 font-bold text-[#171A21] align-top bg-[#FCFBF8] border-r border-[#EFEAE0] whitespace-nowrap"
                        >
                          {section.label}
                        </th>
                      )}

                      <th scope="row" className="py-4 px-5 font-semibold text-[#1F2430] align-top">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span>{row.name}</span>
                            {!row.available_for_registration && (
                              <span className="text-[11px] font-semibold text-[#A84426]">
                                (Unavailable)
                              </span>
                            )}
                          </div>
                          <div className="flex flex-wrap gap-x-3 gap-y-0.5 text-xs font-normal text-[#525866]">
                            {row.eligibility && <span>{row.eligibility}</span>}
                            {row.membership_required && !row.eligibility && (
                              <span>IAPSM membership required.</span>
                            )}
                            {row.minimum_age && !row.eligibility && (
                              <span>Minimum age: {row.minimum_age} years.</span>
                            )}
                            {row.requires_student_proof && (
                              <span>
                                Student/HoD proof required
                                {row.student_proof_max_bytes
                                  ? ` (max ${formatSize(row.student_proof_max_bytes)})`
                                  : ''}
                                .
                              </span>
                            )}
                          </div>
                        </div>
                      </th>

                      {data.slabs.map((slab) => {
                        const fee = row.fees.find((f) => f.slab_code === slab.code);
                        if (!fee) {
                          return (
                            <td
                              key={slab.code}
                              className={`py-4 px-4 text-right text-xs text-[#6B7280] border-l border-[#EFEAE0] ${
                                slab.is_current ? 'bg-[#F5F8FD]' : ''
                              }`}
                            >
                              —
                            </td>
                          );
                        }

                        const hasGstSplit =
                          fee.base_amount !== null &&
                          fee.gst_amount !== null &&
                          Number(fee.gst_amount) > 0;

                        return (
                          <td
                            key={slab.code}
                            className={`py-4 px-4 text-right whitespace-nowrap align-top border-l border-[#EFEAE0] tabular-nums ${
                              slab.is_current ? 'bg-[#F5F8FD]' : ''
                            }`}
                          >
                            <strong
                              className={`block text-[15px] font-bold ${
                                fee.is_current ? 'text-[#183D7A]' : 'text-[#171A21]'
                              }`}
                            >
                              {formatAmount(fee.total_amount, fee.currency)}
                            </strong>
                            {hasGstSplit && (
                              <small className="block text-[11px] text-[#525866] mt-0.5">
                                {formatAmount(fee.base_amount ?? 0, fee.currency)} +{' '}
                                {formatAmount(fee.gst_amount ?? 0, fee.currency)} GST
                                {fee.gst_rate_percent
                                  ? ` (${Number(fee.gst_rate_percent)}%)`
                                  : ''}
                              </small>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              ))}
            </table>
          </div>

          {/* MOBILE: Stacked Cards (below md) */}
          <div className="md:hidden space-y-6">
            {groupedSections.map((section) => (
              <div key={section.code} className="space-y-3">
                <h3 className="text-base font-bold text-[#183D7A] border-b border-[#E0D8C8] pb-1.5">
                  {section.label}
                </h3>

                <div className="space-y-3">
                  {section.rows.map((row) => (
                    <article
                      key={row.code}
                      className="bg-white border border-[#E0D8C8] rounded-xl p-4 space-y-3 shadow-sm"
                    >
                      <div className="space-y-1">
                        <div className="flex items-start justify-between gap-2">
                          <h4 className="text-sm font-bold text-[#171A21] leading-snug">
                            {row.name}
                          </h4>
                          <span className="text-xs font-bold text-[#525866] shrink-0">
                            {row.currency}
                          </span>
                        </div>
                        <div className="text-xs text-[#525866] space-y-0.5">
                          {row.eligibility && <p>{row.eligibility}</p>}
                          {row.membership_required && !row.eligibility && (
                            <p>IAPSM membership required.</p>
                          )}
                          {row.minimum_age && !row.eligibility && (
                            <p>Minimum age: {row.minimum_age} years.</p>
                          )}
                          {row.requires_student_proof && (
                            <p>
                              Student/HoD proof required
                              {row.student_proof_max_bytes
                                ? ` (max ${formatSize(row.student_proof_max_bytes)})`
                                : ''}
                              .
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2.5">
                        {data.slabs.map((slab) => {
                          const fee = row.fees.find((f) => f.slab_code === slab.code);
                          return (
                            <div
                              key={slab.code}
                              className={`rounded-lg border p-2.5 tabular-nums ${
                                slab.is_current
                                  ? 'bg-[#EEF3FB] border-[#183D7A]'
                                  : 'bg-[#FAF8F4] border-[#E6DFD1]'
                              }`}
                            >
                              <p
                                className={`text-[11px] font-bold leading-tight ${
                                  slab.is_current ? 'text-[#183D7A]' : 'text-[#525866]'
                                }`}
                              >
                                {slab.label}
                                {slab.is_current ? ' · Current' : ''}
                              </p>
                              {fee ? (
                                <>
                                  <p className="text-sm font-bold text-[#171A21] mt-1">
                                    {formatAmount(fee.total_amount, fee.currency)}
                                  </p>
                                  {fee.base_amount !== null &&
                                    fee.gst_amount !== null &&
                                    Number(fee.gst_amount) > 0 && (
                                      <p className="text-[10px] text-[#525866] leading-tight mt-0.5">
                                        {formatAmount(fee.base_amount, fee.currency)} + GST
                                      </p>
                                    )}
                                </>
                              ) : (
                                <p className="text-xs text-[#6B7280] mt-1">—</p>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Registration Notes & Guidelines */}
          <section className="bg-[#F4F0E7] border border-[#E0D8C8] rounded-xl p-5 sm:p-6 space-y-3">
            <h3 className="text-lg font-bold text-[#171A21]">
              Registration Notes &amp; Guidelines
            </h3>
            <ul className="space-y-2 text-xs sm:text-sm text-[#2F3440] list-disc pl-5 leading-relaxed">
              {data.calculation.gst_note && (
                <li>
                  <strong className="text-[#171A21]">Taxes &amp; GST:</strong>{' '}
                  {data.calculation.gst_note}
                </li>
              )}
              <li>
                <strong className="text-[#171A21]">Post Graduate Students</strong> must submit an
                Authentication Certificate from their HoD during registration
                {maxProofBytes ? ` (maximum file size: ${formatSize(maxProofBytes)}).` : '.'}
              </li>
              <li>
                <strong className="text-[#171A21]">Accompanying Persons</strong> may be added
                alongside a primary delegate registration in the same currency (up to{' '}
                {data.calculation.max_accompanying_persons} per registration) and do not receive a
                delegate kit.
              </li>
              {data.calculation.mixed_currency_allowed === false && (
                <li>
                  <strong className="text-[#171A21]">Currency Policy:</strong> Mixed-currency
                  registrations are not permitted
                  {data.calculation.automatic_currency_conversion === false
                    ? ' and automatic currency conversion is not applied.'
                    : '.'}
                </li>
              )}
              <li>
                <strong className="text-[#171A21]">Spot Registration</strong> delegate kits are
                subject to availability.
              </li>
            </ul>

            {data.generated_at && (
              <p className="pt-2 border-t border-[#E0D8C8] text-[11px] text-[#525866] tabular-nums">
                Schedule updated: {formatDate(data.generated_at)}
              </p>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
