import type { TIconClassCssIcon } from "@/shared/types/ui/icon";
import type { ReactNode } from "react";

//  тип  операции со слайдом
export type TypeOperationFlip = "increment" | "decrement";

export const SliderActionTypes = {
  changeSlideStart: "CHANGE_INDEX_SLIDE_START",
  resetToRealSlide: "RESET_TO_REAL_SLIDE",
  setIsAnimating: "SET_IS_ANIMATING",
  setTransitionEnabled: "SET_TRANSITION_ENABLED",
  setIndex: "SET_INDEX",
  setPreparedSlides: "SET_PREPARED_SLIDES",
  toggleAutoPlay: "TOGGLE_AUTOPLAY",
  //  для бесконечного слайда установим количество наст элментов
  setTrueLengthSlides: "SET_TRUE_LENGTH",
  //  устанавливаем если есть необходимость в бесконечной карусели
  setIsRepeating: "SET_IS_REPEATING",
} as const;
// опишем действия слайда
export type TSliderAction<T> =
  | {
      //  создим тип на основе значения переменной
      type: typeof SliderActionTypes.resetToRealSlide;
      payload: number;
    }
  | {
      type: typeof SliderActionTypes.changeSlideStart;
      payload: number;
    }
  | {
      type: typeof SliderActionTypes.setIsAnimating;
      payload: boolean;
    }
  | {
      type: typeof SliderActionTypes.setTransitionEnabled;
      payload: boolean;
    }
  | {
      type: typeof SliderActionTypes.setIndex;
      payload: number;
    }
  | {
      type: typeof SliderActionTypes.setPreparedSlides;
      payload: T[];
    }
  | {
      type: typeof SliderActionTypes.toggleAutoPlay;
      payload: boolean;
    }
  | {
      type: typeof SliderActionTypes.setTrueLengthSlides;
      payload: number;
    }
  | {
      type: typeof SliderActionTypes.setIsRepeating;
      payload: boolean;
    };

export const LEFT_DIRECTION = 'left';
export const RIGHT_DORECTION ='right';

export type TDirectionTo = typeof LEFT_DIRECTION | typeof RIGHT_DORECTION;

export type TArrow = {
  key: TDirectionTo;
  onClick: () => void;
  icon: TIconClassCssIcon;
};

// type slide = TSlideItem

//   общие параметры слайдера
//  переделать слайдер под след настройки
//  и выделать в типы слайдера

// export type ThemeSlide = "dark" | "light"; //пока заглушка нужнали она здесь ?

// //  перенести в main-promo-slider
// export type BasedSlide = {
//   typeTheme?: ThemeSlide;
// }

export type Callback = () => void;

// переделать везде на этот тип
export type THandlersDirections = {
  goNextSlide: Callback;
  goPrevSlide: Callback;
};

export type TSettingAutoplay = {
  runAutoPlay: Callback;
  stopAutoPlay: Callback;
};

export type TArgsRenderMainPromoSliderUI = {
  isPagination?: boolean;
  // settingAutoPlay: TSettingAutoplay
};

export type RenderSliderUIFunc = ({
  isPagination,
}: TArgsRenderMainPromoSliderUI) => ReactNode;

export type SliderCommonSettings = {
  infiniteLoop?: boolean;
  quantityShowSlides?: number;
  isPagination?: boolean;
  autoPlay?: boolean;
  autoPlayTime?: number;
  pagePaginationSize?: number;
};

export type TSliderProps<T> = SliderCommonSettings & {
  slides: T[];
  children: RenderSliderUIFunc;
};

// возможно пробить тип дженерика дальше ?
//  выделить в типы хука или слайдера
export type ChangeSlideSettings = Pick<
  SliderCommonSettings,
  "autoPlay" | "autoPlayTime" | "pagePaginationSize" | "infiniteLoop"
> & {
  quantityShowSlides: number;
};
//  для хука автоплея слайдов
export type AutoPlaySetting = Pick<
  SliderCommonSettings,
  "autoPlay" | "infiniteLoop" | "autoPlayTime"
> & {

  indexSlide: number;
  slidesArrLength: number;
  isAutoPlayState?: boolean;
  quantityShowSlides: number;
} & THandlersDirections;





export type TSwipeCoordinates = {
  currentCoordinate:number | null,  
  lastCoordinate:number | null
}