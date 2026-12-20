export interface Pt { x: number; y: number }
export interface Box { x0: number; y0: number; x1: number; y1: number }
/** One drawn run of a path, flattened to straight pieces. */
export interface Contour { pts: Pt[]; closed: boolean }
