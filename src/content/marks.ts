/** The department logos, exactly as exported from Figma (page "Logos"), on their 1000 unit board. */
export type Shape = { d: string; c: string }
export type MarkName = 'hq' | 'design' | 'frontend' | 'backend' | 'seo' | 'marketing'
export const STROKE = 79

export const MARKS: Record<MarkName, Shape[]> = {
  hq: [
    { d: 'M329.964 585.036L500.037 755.109L670.109 585.036', c: '#8B8B8B' },
    { d: 'M670.11 415.109L500.037 245.036L329.965 415.109', c: '#DDB12A' },
  ],
  design: [
    { d: 'M680.374 560.254L680.374 319.735L439.855 319.735', c: '#DD82BE' },
    { d: 'M319.698 439.891L319.698 680.411L560.217 680.411', c: '#9D437F' },
  ],
  frontend: [
    { d: 'M585.257 670.146L755.33 500.073L585.257 330.001', c: '#B582DD' },
    { d: 'M415.33 330.001L245.257 500.073L415.33 670.146', c: '#744F91' },
  ],
  backend: [
    { d: 'M550.256 319.456L680.131 319.456L680.131 679.722L550.256 679.722', c: '#FFFFFF' },
    { d: 'M466.256 680.132L319.455 680.132L319.454 319.222L466.256 319.222', c: '#B9B9B9' },
  ],
  seo: [
    { d: 'M264.481 669.628L434.554 499.555L264.481 329.482', c: '#E47809' },
    { d: 'M735.591 329.482L565.518 499.554L735.591 669.627', c: '#F9AE0B' },
  ],
  marketing: [
    { d: 'M670.205 509.073L500.132 339L330.06 509.073', c: '#4887C4' },
    { d: 'M320 653.236L680.265 653.236', c: '#5FD0F4' },
  ],
}
export const glow = (m: MarkName) => MARKS[m][m === 'hq' || m === 'marketing' ? 1 : 0].c
