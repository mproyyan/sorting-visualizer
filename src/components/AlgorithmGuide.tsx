import type { AlgorithmDefinition } from '../types/visualizer';

interface AlgorithmGuideProps {
  algorithm: AlgorithmDefinition;
  arraySize: number;
  totalComparisons: number;
  totalSwaps: number;
}

interface MetricCellProps {
  label: string;
  value: string;
  positive?: boolean;
}

function MetricCell({ label, value, positive }: MetricCellProps) {
  let containerClass = 'border-[#E5E7EB] bg-[#FAFAFB]';
  let valueClass = 'text-[#111827]';

  if (positive === true) {
    containerClass = 'border-[#059669]/30 bg-[#D1FAE5]/45';
    valueClass = 'text-[#065F46]';
  }

  return (
    <div className={`rounded-md border px-3 py-2 ${containerClass}`}>
      <div className="text-[11px] text-[#6B7280]">{label}</div>
      <div className={`mt-0.5 font-mono text-xs font-semibold tabular-nums ${valueClass}`}>
        {value}
      </div>
    </div>
  );
}

export function AlgorithmGuide({
  algorithm,
  arraySize,
  totalComparisons,
  totalSwaps,
}: AlgorithmGuideProps) {
  const { name, explanation } = algorithm;
  const { tagline, overview, howItWorks, complexity, notes, bigO } = explanation;
  const currentRunSummary = bigO.describeCurrentRun
    ? bigO.describeCurrentRun(arraySize, totalComparisons, totalSwaps)
    : null;

  return (
    <section
      id="algorithm-guide"
      aria-label="Algorithm explanation"
      className="border-t border-[#E5E7EB] bg-white px-4 py-8 lg:px-6 lg:py-10"
    >
      <div className="mx-auto max-w-6xl">
        <header>
          <h2 className="text-base font-semibold tracking-tight text-[#111827]">
            Cara kerja {name}
          </h2>
          <p className="mt-1 text-sm text-[#4B5563]">{tagline}</p>
        </header>

        <div className="mt-6 grid grid-cols-1 gap-8 border-t border-[#E5E7EB] pt-6 lg:grid-cols-[1.35fr_0.65fr]">
          {/* Left column: overview & step-by-step mechanics */}
          <div>
            <p className="max-w-[68ch] text-sm leading-6 text-[#374151]">{overview}</p>

            <h3 className="mt-6 text-xs font-medium text-[#6B7280]">Alur langkah</h3>
            <ol className="mt-3">
              {howItWorks.map((step, index) => (
                <li
                  key={step.title}
                  className="flex gap-3.5 border-t border-[#F3F4F6] py-3.5 first:border-t-0 first:pt-0 last:pb-0"
                >
                  <span className="mt-0.5 w-5 shrink-0 font-mono text-xs font-medium tabular-nums text-[#6B7280]">
                    {index + 1}.
                  </span>
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-[#111827]">{step.title}</div>
                    <p className="mt-1 text-sm leading-6 text-[#4B5563]">{step.detail}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          {/* Right column: complexity & notes */}
          <div className="lg:border-l lg:border-[#E5E7EB] lg:pl-8">
            <h3 className="text-xs font-medium text-[#6B7280]">
              Kompleksitas &amp; karakteristik
            </h3>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <MetricCell label="Best" value={complexity.best} />
              <MetricCell label="Average" value={complexity.average} />
              <MetricCell label="Worst" value={complexity.worst} />
              <MetricCell label="Space" value={complexity.space} />
              <MetricCell
                label="Stable"
                value={complexity.stable ? 'Ya' : 'Tidak'}
                positive={complexity.stable}
              />
              <MetricCell
                label="In-place"
                value={complexity.inPlace ? 'Ya' : 'Tidak'}
                positive={complexity.inPlace}
              />
            </div>

            <h3 className="mt-6 text-xs font-medium text-[#6B7280]">Catatan</h3>
            <ul className="mt-2.5 space-y-2 text-sm leading-6 text-[#4B5563]">
              {notes.map((note) => (
                <li key={note} className="flex items-start gap-2.5">
                  <span
                    className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-xs bg-[#CBD5E1]"
                    aria-hidden="true"
                  />
                  <span>{note}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Big O Deep Dive */}
        <div className="mt-8 border-t border-[#E5E7EB] pt-6">
          <h3 className="text-sm font-semibold tracking-tight text-[#111827]">
            Analisis Big O
          </h3>
          <p className="mt-1 max-w-[72ch] text-sm text-[#4B5563]">{bigO.summary}</p>

          <div className="mt-5 grid grid-cols-1 gap-8 lg:grid-cols-[1.2fr_0.8fr]">
            {/* Left column: Time complexity derivation & cases */}
            <div>
              <h4 className="text-xs font-medium text-[#6B7280]">
                Mengapa {complexity.average}?
              </h4>

              <div className="mt-2.5 rounded-md border border-[#E5E7EB] bg-[#FAFAFB] px-3.5 py-2.5">
                <div className="overflow-x-auto font-mono text-xs font-medium tabular-nums text-[#111827]">
                  {bigO.timeFormula}
                </div>
                {currentRunSummary ? (
                  <div className="mt-1.5 border-t border-[#E5E7EB] pt-1.5 font-mono text-xs tabular-nums text-[#2563EB]">
                    {currentRunSummary}
                  </div>
                ) : null}
              </div>

              <p className="mt-3 text-sm leading-6 text-[#4B5563]">{bigO.timeDerivation}</p>

              <div className="mt-5 divide-y divide-[#F3F4F6] border-t border-[#E5E7EB]">
                {bigO.cases.map((item) => (
                  <div key={item.label} className="py-3.5 last:pb-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-semibold text-[#111827]">
                        {item.label}
                      </span>
                      <span className="rounded border border-[#E5E7EB] bg-[#FAFAFB] px-1.5 py-0.5 font-mono text-[11px] font-medium tabular-nums text-[#111827]">
                        {item.notation}
                      </span>
                      <span className="text-xs text-[#6B7280]">{item.condition}</span>
                    </div>
                    <p className="mt-1 text-sm leading-6 text-[#4B5563]">
                      {item.explanation}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Right column: Space complexity & growth scale */}
            <div className="lg:border-l lg:border-[#E5E7EB] lg:pl-8">
              <h4 className="text-xs font-medium text-[#6B7280]">
                Space Complexity ({complexity.space})
              </h4>
              <p className="mt-2 text-sm leading-6 text-[#4B5563]">
                {bigO.spaceExplanation}
              </p>

              <h4 className="mt-6 text-xs font-medium text-[#6B7280]">
                Skala pertumbuhan
              </h4>
              <p className="mt-1 text-xs leading-5 text-[#6B7280]">{bigO.growthLabel}</p>

              <div className="mt-3 overflow-x-auto rounded-md border border-[#E5E7EB]">
                <table className="w-full border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#E5E7EB] bg-[#FAFAFB] text-[#6B7280]">
                      <th className="px-3 py-2 font-medium">n</th>
                      <th className="px-3 py-2 font-medium">Perbandingan</th>
                      <th className="px-3 py-2 font-medium">Dampak</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F3F4F6]">
                    <tr className="bg-[#EFF6FF]/70">
                      <td className="px-3 py-2 font-mono font-semibold tabular-nums text-[#1D4ED8]">
                        {arraySize}
                      </td>
                      <td className="px-3 py-2 font-mono font-semibold tabular-nums text-[#1D4ED8]">
                        {totalComparisons}
                      </td>
                      <td className="px-3 py-2 font-medium text-[#1D4ED8]">
                        Array saat ini
                      </td>
                    </tr>
                    {bigO.growthPoints.map((point) => (
                      <tr key={point.n}>
                        <td className="px-3 py-2 font-mono tabular-nums text-[#111827]">
                          {point.n.toLocaleString('id-ID')}
                        </td>
                        <td className="px-3 py-2 font-mono tabular-nums text-[#111827]">
                          {point.operations}
                        </td>
                        <td className="px-3 py-2 text-[#4B5563]">{point.note}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
