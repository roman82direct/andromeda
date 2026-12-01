import { type ReactNode } from "react";
import { useSliderInteractions } from "../../hooks/useSliderInteraction";
import styles from "./slider-interactions.module.css";
import type { THandlersDirections } from "../../types";

type TCalback = () => void;

type SliderInteractionsProps = {
  children: ReactNode;
  autoPlayParams: THandlersDirections & {
    enabledAutoPlay: boolean;
    stopAutoPlay: TCalback;
    runAutoPlay: TCalback;
  };
};

export const SliderInteractions = ({
  children,
  autoPlayParams,
}: SliderInteractionsProps) => {
  const {
    onPointerEnter,
    onPointerLeave,
    onPointerUp,
    onPointerDown,
    onPointerCancel,
    onPointerMove
  } = useSliderInteractions({
    enabled: autoPlayParams.enabledAutoPlay, // тумблер
    pauseAutoPlay: autoPlayParams.stopAutoPlay,
    resumeAutoPlay: autoPlayParams.runAutoPlay,
    goNextSlide: () => autoPlayParams.goNextSlide(),
    goPrevSlide: () => autoPlayParams.goPrevSlide(),
  });

  return (
    <div
      className={styles["slider-container"]}
      //  тач прикосновение = нажал или прикоснулся
      onPointerDown={onPointerDown}
      //  оторвал палец или мышку от экрана
      onPointerUp={onPointerUp}
      // работа с мышкой границы
      onPointerEnter={onPointerEnter}
      onPointerLeave={onPointerLeave}
      onPointerCancel={onPointerCancel}
      //  зажатие  пальцем или движение мышки над объектом
      onPointerMove={onPointerMove}
    >
      {children}
    </div>
  );
};
