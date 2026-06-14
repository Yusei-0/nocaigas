declare module 'tour' {
  export interface TourStep {
    target?: string;
    content: string;
    placement?: string[];
    before?: () => Promise<void>;
    after?: () => Promise<void>;
  }

  export interface TourConfig {
    canExit?: boolean;
    padding?: number;
    maxHeight?: number;
    maxWidth?: number;
    maskVisible?: boolean;
    maskVisibleOnNoTarget?: boolean;
    maskClickThrough?: boolean;
    maskScrollThrough?: boolean;
    maskColor?: string;
    scrollBox?: string;
    previousText?: string;
    nextText?: string;
    finishText?: string;
    showPrevious?: boolean;
    showNext?: boolean;
    animationDuration?: number;
    placement?: string[];
    dark?: boolean;
    disableInteraction?: boolean;
    disableEscExit?: boolean;
    steps: TourStep[];
  }

  const Tour: {
    start(config: TourConfig): Promise<void>;
    stop(): Promise<void>;
    next(): Promise<void>;
    previous(): Promise<void>;
    goto(index: number): Promise<void>;
  };

  export default Tour;
}
