export interface ElementContext {
  selector: string;
  tagName: string;
  classes: string[];
  id: string | null;
  componentName: string | null;
  computedStyles: {
    backgroundColor: string;
    color: string;
    fontSize: string;
    fontFamily: string;
    padding: string;
    margin: string;
    borderRadius: string;
    border: string;
  };
  innerText: string;
}

export interface Annotation {
  id: string;
  createdAt: number;
  note: string;
  context: ElementContext;
  resolved: boolean;
}

export interface PageSession {
  url: string;
  annotations: Annotation[];
  createdAt: number;
  updatedAt: number;
}

export type MessageType =
  | 'GET_SESSION'
  | 'SAVE_ANNOTATION'
  | 'REMOVE_ANNOTATION'
  | 'CLEAR_SESSION'
  | 'GET_ALL_SESSIONS'
  | 'SESSION_UPDATED'
  | 'TOGGLE_PICKER'
  | 'TOGGLE_SIDEBAR';

export interface Message {
  type: MessageType;
  url?: string;
  annotation?: Annotation;
  id?: string;
}
