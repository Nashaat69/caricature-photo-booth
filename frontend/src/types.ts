export type BoothState = 'IDLE' | 'CAPTURE' | 'GENERATING' | 'REVEALING' | 'RESULT';

export interface GenerateResponse {
  image_base64: string;
  mock: boolean;
}
