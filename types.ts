export interface MemeConfig {
  tone: string;
  customContext: string;
}

export interface GeneratedMeme {
  caption: string;
  imageBase64: string;
}

export enum ToneType {
  FUNNY = 'مضحك',
  SARCASTIC = 'ساخر',
  DARK = 'كوميديا سوداء',
  EGYPTIAN = 'مصري',
  SAUDI = 'سعودي',
  WHOLESOME = 'لطيف/بريئ',
  WORK = 'عن العمل',
  PROGRAMMING = 'برمجة'
}

export interface GalleryImage {
  id: string;
  url: string;
  label: string;
}
