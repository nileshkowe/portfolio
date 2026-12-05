'use client'

import { useEffect, useMemo, useState } from 'react'
import './Lab.css'

const sample = { width: 4, height: 2.4 }
const objectives = [
  { value: '10×', field: 1.3, detail: '1.30 mm field' },
  { value: '20×', field: 0.65, detail: '0.65 mm field' },
  { value: '40×', field: 0.325, detail: '0.33 mm field' },
] as const

type OcrCandidate = { text: string; confidence: number }
type OcrToken = { key: string; candidates: readonly OcrCandidate[] }

const ocrSamples: { id: string; label: string; detail: string; tokens: readonly OcrToken[] }[] = [
  {
    id: 'clean',
    label: 'Crisp',
    detail: 'high contrast',
    tokens: [
      { key: 'ACCESSION', candidates: [{ text: 'B4-0726', confidence: 98 }, { text: '84-0726', confidence: 42 }] },
      { key: 'STAIN', candidates: [{ text: 'H&E', confidence: 97 }, { text: 'H8E', confidence: 36 }] },
      { key: 'TISSUE', candidates: [{ text: 'LIVER', confidence: 99 }, { text: 'LIVFR', confidence: 49 }] },
    ],
  },
  {
    id: 'faded',
    label: 'Faded',
    detail: 'ink wear',
    tokens: [
      { key: 'ACCESSION', candidates: [{ text: 'B4-0726', confidence: 82 }, { text: '84-0726', confidence: 77 }] },
      { key: 'STAIN', candidates: [{ text: 'H&E', confidence: 91 }, { text: 'H8E', confidence: 71 }] },
      { key: 'TISSUE', candidates: [{ text: 'LIVER', confidence: 75 }, { text: 'LIVFR', confidence: 70 }] },
    ],
  },
  {
    id: 'folded',
    label: 'Folded',
    detail: 'label crease',
    tokens: [
      { key: 'ACCESSION', candidates: [{ text: 'B4-0726', confidence: 66 }, { text: '84-0726', confidence: 64 }] },
      { key: 'STAIN', candidates: [{ text: 'H&E', confidence: 58 }, { text: 'H8E', confidence: 57 }] },
      { key: 'TISSUE', candidates: [{ text: 'LIVER', confidence: 77 }, { text: 'LIVFR', confidence: 61 }] },
    ],
  },
]

function getTileCount(distance: number, field: number, overlap: number) {
  if (distance <= field) return 1
  return Math.ceil((distance / field - overlap) / (1 - overlap))
}

/** An accessible browser-only demo of how objective and overlap change raster coverage. */
export default function Lab() {
  const [objective, setObjective] = useState<(typeof objectives)[number]['value']>('20×')
  const [overlapPercent, setOverlapPercent] = useState(10)
  const [completedTiles, setCompletedTiles] = useState(0)
  const [isScanning, setIsScanning] = useState(false)
  const [ocrSampleId, setOcrSampleId] = useState('faded')
  const [ocrThreshold, setOcrThreshold] = useState(75)
  const selected = objectives.find((item) => item.value === objective) ?? objectives[1]
  const overlap = overlapPercent / 100

  const scan = useMemo(() => {
    const columns = getTileCount(sample.width, selected.field, overlap)
    const rows = getTileCount(sample.height, selected.field, overlap)
    const total = columns * rows
    return { columns, rows, total, estimatedSeconds: Math.ceil(total * 0.42) }
  }, [selected.field, overlap])
  const selectedOcrSample = ocrSamples.find((item) => item.id === ocrSampleId) ?? ocrSamples[1]
  const acceptedOcrCount = selectedOcrSample.tokens.filter((token) => {
    const [candidate, alternative] = token.candidates
    const aboveThreshold = candidate.confidence >= ocrThreshold
    const ambiguous = alternative.confidence >= ocrThreshold && candidate.confidence - alternative.confidence <= 10
    return aboveThreshold && !ambiguous
  }).length

  useEffect(() => {
    setIsScanning(false)
    setCompletedTiles(0)
  }, [objective, overlapPercent])

  useEffect(() => {
    if (!isScanning) return
    const timer = window.setInterval(() => {
      if (document.visibilityState !== 'visible') return
      setCompletedTiles((done) => Math.min(done + 1, scan.total))
    }, 105)
    return () => window.clearInterval(timer)
  }, [isScanning, scan.total])

  useEffect(() => {
    if (isScanning && completedTiles >= scan.total) setIsScanning(false)
  }, [completedTiles, isScanning, scan.total])

  const startScan = () => {
    setCompletedTiles(0)
    setIsScanning(true)
  }

  const status = isScanning
    ? 'Synthetic scan in progress.'
    : completedTiles === scan.total && scan.total > 0
      ? `Scan complete: ${scan.total} tiles visited.`
      : 'Ready to scan the synthetic specimen.'

  return (
    <section className="studio-lab" id="lab" aria-labelledby="studio-lab-title">
      <div className="studio-lab__inner">
        <div className="studio-lab__intro">
          <p className="studio-lab__eyebrow"><span>FIELD NOTES / 02</span> TRY THE SCANNER</p>
          <h2 id="studio-lab-title">Set the field.<br /><em>See the trade-off.</em></h2>
          <p className="studio-lab__lede">Choose an objective and overlap. The synthetic slide updates its tile grid so you can see how resolution changes the scan plan.</p>
        </div>

        <div className="studio-lab__workbench">
          <div className="studio-lab__controls">
            <fieldset className="studio-lab__objective">
              <legend><span>01</span> Objective</legend>
              <div className="studio-lab__objective-options">
                {objectives.map((item) => (
                  <label className={objective === item.value ? 'is-selected' : ''} key={item.value}>
                    <input
                      type="radio"
                      name="synthetic-objective"
                      value={item.value}
                      checked={objective === item.value}
                      onChange={() => setObjective(item.value)}
                    />
                    <span className="studio-lab__objective-value">{item.value}</span>
                    <span className="studio-lab__objective-detail">{item.detail}</span>
                  </label>
                ))}
              </div>
            </fieldset>

            <div className="studio-lab__overlap-control">
              <div className="studio-lab__control-label">
                <label htmlFor="studio-lab-overlap"><span>02</span> Tile overlap</label>
                <output htmlFor="studio-lab-overlap">{overlapPercent}%</output>
              </div>
              <input
                id="studio-lab-overlap"
                type="range"
                min="0"
                max="30"
                step="5"
                value={overlapPercent}
                onChange={(event) => setOverlapPercent(Number(event.target.value))}
              />
              <div className="studio-lab__range-labels" aria-hidden="true"><span>0%</span><span>30%</span></div>
              <p>Extra coverage helps stitching find matching features across neighbouring fields.</p>
            </div>

            <div className="studio-lab__metrics" aria-live="polite" aria-atomic="true">
              <div><span>FIELDS</span><strong>{scan.total}</strong></div>
              <div><span>GRID</span><strong>{scan.columns} × {scan.rows}</strong></div>
              <div><span>SIM. TIME</span><strong>~{scan.estimatedSeconds}s</strong></div>
            </div>

            <button className="studio-lab__scan-button" type="button" onClick={startScan} disabled={isScanning}>
              <span>{isScanning ? 'Scanning…' : completedTiles === scan.total ? 'Scan again' : 'Run synthetic scan'}</span>
              <span aria-hidden="true">{isScanning ? '↻' : '↗'}</span>
            </button>
            <p className="studio-lab__disclaimer">Illustrative model, not scanner calibration. Estimate uses 0.42 s per tile; the browser animation is accelerated.</p>
          </div>

          <div className="studio-lab__visual">
            <div className="studio-lab__visual-head">
              <span>SPECIMEN / DEMO-04</span>
              <span>{sample.width.toFixed(1)} × {sample.height.toFixed(1)} mm</span>
            </div>
            <div className="studio-lab__map-wrap">
              <svg
                className="studio-lab__map"
                viewBox="0 0 600 360"
                role="img"
                aria-label={`${objective} raster scan plan with ${scan.columns} columns, ${scan.rows} rows, and ${scan.total} fields.`}
                preserveAspectRatio="xMidYMid meet"
              >
                <defs>
                  <pattern id="studio-lab-paper-grid" width="12" height="12" patternUnits="userSpaceOnUse">
                    <circle cx="1" cy="1" r=".65" fill="#5e5d56" opacity=".25" />
                  </pattern>
                  <clipPath id="studio-lab-specimen-clip">
                    <path d="M48 73C99 28 159 47 205 39c55-10 95 22 151 8 56-14 91 4 147 11 55 7 61 47 43 92-17 44 16 75-9 121-25 46-82 36-128 45-46 8-90-3-139 8-52 12-101-9-146-3-45 6-78-18-75-60 3-40-27-78-15-111 10-29-16-47 14-77Z" />
                  </clipPath>
                </defs>
                <rect width="600" height="360" fill="url(#studio-lab-paper-grid)" />
                <path d="M48 73C99 28 159 47 205 39c55-10 95 22 151 8 56-14 91 4 147 11 55 7 61 47 43 92-17 44 16 75-9 121-25 46-82 36-128 45-46 8-90-3-139 8-52 12-101-9-146-3-45 6-78-18-75-60 3-40-27-78-15-111 10-29-16-47 14-77Z" fill="#ded7c9" stroke="#79776c" strokeWidth="1.5" />
                <g clipPath="url(#studio-lab-specimen-clip)" fill="#c6bda9" opacity=".8">
                  <path d="M106 89c39-25 64 9 84 39s-16 51-42 47-78-54-42-86Zm153-17c29-9 61 4 58 31s-31 40-57 25-31-46-1-56Zm108 68c39-18 82 4 66 38s-59 35-83 14-14-42 17-52ZM148 211c35-25 83 1 71 35s-53 49-83 27-24-41 12-62Zm176-4c30-18 74-4 75 25s-35 43-72 31-34-41-3-56Zm128 41c40-14 60 12 42 40s-64 21-69-2 0-30 27-38Z" />
                </g>
                <g clipPath="url(#studio-lab-specimen-clip)" fill="#f45a2a" opacity=".2">
                  <circle cx="169" cy="127" r="20" /><circle cx="360" cy="172" r="28" /><circle cx="244" cy="258" r="17" /><circle cx="470" cy="116" r="14" />
                </g>
                <g clipPath="url(#studio-lab-specimen-clip)">
                  {Array.from({ length: scan.total }, (_, index) => {
                    const row = Math.floor(index / scan.columns)
                    const positionInRow = index % scan.columns
                    const column = row % 2 === 0 ? positionInRow : scan.columns - 1 - positionInRow
                    const x = (column * 600) / scan.columns
                    const y = (row * 360) / scan.rows
                    const width = 600 / scan.columns
                    const height = 360 / scan.rows
                    const done = index < completedTiles
                    const active = isScanning && index === completedTiles
                    return (
                      <g key={`${scan.columns}-${scan.rows}-${index}`}>
                        <rect
                          x={x}
                          y={y}
                          width={width}
                          height={height}
                          fill={done ? '#f45a2a' : active ? '#f45a2a' : 'transparent'}
                          fillOpacity={done ? '.25' : active ? '.16' : 0}
                          stroke={active ? '#f45a2a' : '#f45a2a'}
                          strokeOpacity={active ? '.95' : '.5'}
                          strokeWidth={active ? '2.4' : '1'}
                          vectorEffect="non-scaling-stroke"
                        />
                        {done && (
                          <text x={x + width / 2} y={y + height / 2 + 4} textAnchor="middle" fill="#9d3c1d" fontSize={Math.min(14, width / 3)} fontFamily="monospace">
                            {String(index + 1).padStart(2, '0')}
                          </text>
                        )}
                      </g>
                    )
                  })}
                </g>
                <path d="M48 73C99 28 159 47 205 39c55-10 95 22 151 8 56-14 91 4 147 11 55 7 61 47 43 92-17 44 16 75-9 121-25 46-82 36-128 45-46 8-90-3-139 8-52 12-101-9-146-3-45 6-78-18-75-60 3-40-27-78-15-111 10-29-16-47 14-77Z" fill="none" stroke="#79776c" strokeWidth="1.5" />
              </svg>
            </div>
            <div className="studio-lab__map-legend" aria-hidden="true">
              <span><i className="studio-lab__legend-field" /> FIELD OF VIEW</span>
              <span><i className="studio-lab__legend-done" /> VISITED</span>
              <span><i className="studio-lab__legend-active" /> ACTIVE</span>
            </div>
            <div className="studio-lab__status" role="status" aria-live="polite">
              <span className={isScanning ? 'is-running' : ''} aria-hidden="true" />
              {status}
              <progress className="studio-lab__progress" aria-label="Synthetic scan progress" max={scan.total} value={completedTiles} />
              <span className="studio-lab__status-count">{Math.round((completedTiles / scan.total) * 100)}%</span>
            </div>
            <p className="studio-lab__reading">The grid follows a serpentine acquisition path, row by row, with fields sized from the selected objective.</p>
          </div>
        </div>

        <section className="studio-lab__ocr" aria-labelledby="studio-lab-ocr-title">
          <div className="studio-lab__ocr-intro">
            <p className="studio-lab__eyebrow"><span>02 / LABEL QC</span> OCR CONFIDENCE</p>
            <h3 id="studio-lab-ocr-title">When should a label need a second look?</h3>
            <p>Change the sample and confidence threshold. Close candidates stay flagged for review instead of being silently accepted.</p>
          </div>

          <div className="studio-lab__ocr-panel">
            <div className="studio-lab__ocr-settings">
              <fieldset className="studio-lab__sample-options">
                <legend>Sample variation</legend>
                {ocrSamples.map((item) => (
                  <label key={item.id} className={ocrSampleId === item.id ? 'is-selected' : ''}>
                    <input
                      type="radio"
                      name="synthetic-ocr-sample"
                      value={item.id}
                      checked={ocrSampleId === item.id}
                      onChange={() => setOcrSampleId(item.id)}
                    />
                    <span>{item.label}</span>
                    <small>{item.detail}</small>
                  </label>
                ))}
              </fieldset>

              <div className="studio-lab__threshold">
                <div className="studio-lab__threshold-label">
                  <label htmlFor="studio-lab-threshold">Expected confidence</label>
                  <output htmlFor="studio-lab-threshold">{ocrThreshold}%</output>
                </div>
                <input
                  id="studio-lab-threshold"
                  type="range"
                  min="55"
                  max="95"
                  step="5"
                  value={ocrThreshold}
                  onChange={(event) => setOcrThreshold(Number(event.target.value))}
                />
                <p>A token is accepted only above this score. Similar alternatives trigger review.</p>
              </div>
            </div>

            <div className="studio-lab__ocr-results">
              <div className="studio-lab__ocr-results-head">
                <span>LABEL CANDIDATES / {selectedOcrSample.label.toUpperCase()}</span>
                <span>{acceptedOcrCount} / {selectedOcrSample.tokens.length} CLEAR</span>
              </div>
              {selectedOcrSample.tokens.map((token) => {
                const [candidate, alternative] = token.candidates
                const passes = candidate.confidence >= ocrThreshold
                const ambiguous = alternative.confidence >= ocrThreshold && candidate.confidence - alternative.confidence <= 10
                const decision = !passes ? 'REVIEW' : ambiguous ? 'CHECK' : 'CLEAR'
                return (
                  <div className="studio-lab__ocr-row" key={token.key}>
                    <span className="studio-lab__ocr-key">{token.key}</span>
                    <div className="studio-lab__ocr-candidates">
                      <div className="studio-lab__candidate-line">
                        <code>{candidate.text}</code>
                        <span className="studio-lab__candidate-bar"><i style={{ width: `${candidate.confidence}%` }} /></span>
                        <small>{candidate.confidence}%</small>
                      </div>
                      <div className="studio-lab__candidate-line is-alt">
                        <code>{alternative.text}</code>
                        <span className="studio-lab__candidate-bar"><i style={{ width: `${alternative.confidence}%` }} /></span>
                        <small>{alternative.confidence}%</small>
                      </div>
                    </div>
                    <span className={`studio-lab__ocr-decision is-${decision.toLowerCase()}`}>{decision}</span>
                  </div>
                )
              })}
              <p className="studio-lab__ocr-summary" role="status" aria-live="polite">
                {acceptedOcrCount} of {selectedOcrSample.tokens.length} tokens clear the {ocrThreshold}% rule.
              </p>
            </div>
          </div>
          <p className="studio-lab__ocr-note">Synthetic confidence candidates demonstrate a review rule; no OCR model runs in this demo.</p>
        </section>
      </div>
    </section>
  )
}
