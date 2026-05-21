export interface Holding {
  id: number;
  ticker: string;
  shares: number;
  cost: number;
  current: number;
}

export interface NewHoldingForm {
  ticker: string;
  shares: string;
  cost: string;
  current: string;
}
