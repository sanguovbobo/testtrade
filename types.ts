
export enum TradeType {
  IMPORT = 'Import',
  EXPORT = 'Export',
  BOTH = 'Both'
}

export interface TradeDataPoint {
  year: number;
  value: number;
  partner?: string;
}

export interface TradeAnalysis {
  summary: string;
  trends: string[];
  recommendations: string[];
  sources: { title: string; uri: string }[];
}

export interface SearchParams {
  product: string;
  country: string;
  type: TradeType;
}
