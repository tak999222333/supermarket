export interface ScanResult {
  store: string;
  item: string;
  price: number;
}

export interface ScanHistoryItem extends ScanResult {
  id: string;
  scannedAt: string;
  imageUrl?: string;
  sourceType: 'shelf_tag' | 'receipt' | 'packaging';
  originalNote?: string;
  currency: 'HKD' | 'TWD';
}

export interface BatchScanResult {
  store: string;
  items: Array<{
    item: string;
    price: number;
  }>;
  totalPrice?: number;
}

export interface SampleImage {
  id: string;
  title: string;
  description: string;
  store: string;
  type: 'shelf_tag' | 'receipt' | 'packaging';
  dataUrl: string;
  expectedResult: ScanResult;
}
