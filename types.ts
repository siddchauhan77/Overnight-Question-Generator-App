
export interface Question {
  id: string;
  text: string;
}

export interface Wheel {
  id: string;
  title: string;
  questionIds: string[];
}

export type View =
  | { name: 'main' }
  | { name: 'questionBank' }
  | { name: 'wheelEditor'; wheelId?: string }
  // Fix: Add 'spinningWheel' view type
  | { name: 'spinningWheel'; wheelId: string };
