/** The department logos, exactly as exported from Figma (page "Logos"), on their 1000 unit board. */
export type Shape = { d: string; c: string; fill?: true }
export type MarkName = 'hq' | 'design' | 'frontend' | 'backend' | 'seo' | 'marketing' | 'motion' | 'data' | 'security' | 'ideas' | 'pm'
export const STROKE = 79
const box = (x: number, y: number, w: number, h: number) => `M${x} ${y}h${w}v${h}h${-w}z`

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
  motion: [
    { d: 'M500 217.551L782.449 500L500 782.449L217.551 500Z', c: '#4848C4', fill: true },
    { d: 'M782.449 500L500 217.551V782.449L782.449 500Z', c: '#8B8BDA', fill: true },
  ],
  data: [
    { d: box(290.89, 631.235, 418.221, 79), c: '#E3A8C4', fill: true },
    { d: box(290.89, 460.5, 418.221, 79), c: '#E3A8C4', fill: true },
    { d: box(293.367, 289.765, 248, 79), c: '#9B1C5B', fill: true },
    { d: box(630.11, 289.765, 79, 79), c: '#9B1C5B', fill: true },
  ],
  security: [
    { d: 'M330.06 480.295L500.133 650.368L670.206 480.295', c: '#FFDF00' },
    { d: 'M680.266 336.133L320 336.133', c: '#FFEC66' },
  ],
  ideas: [
    { d: 'M500 277.096L500 584.51', c: '#48C452' },
    { d: box(460.504, 637.169, 78.9966, 78.9966), c: '#5FF46B', fill: true },
  ],
  pm: [
    { d: box(319.309, 631.234, 161.004, 79), c: '#FFBD79', fill: true },
    { d: box(319.309, 460.5, 361.383, 79), c: '#DD6730', fill: true },
    { d: box(321.786, 289.766, 248, 79), c: '#FFBD79', fill: true },
  ],
}
export const glow = (m: MarkName) => (m === 'motion' ? '#8B8BDA' : m === 'hq' ? '#DDB12A' : MARKS[m][m === 'data' || m === 'seo' ? 0 : m === 'marketing' || m === 'ideas' ? 1 : 0].c)
