import { useEffect, useRef } from "react";
import type { AutoPlaySetting } from "../types";
import { useControlInterval } from "./useControlInterval";

export const useAutoPlayShowSlides = ({
  indexSlide,
  infiniteLoop,
  autoPlay,
  slidesArrLength,
  autoPlayTime,
  isAutoPlayState,
  goNextSlide,
  goPrevSlide,
  quantityShowSlides,
}: AutoPlaySetting) => {
  // выносим  вычиcление необходимости бесконечной ленты
  const isInfiniteScroll = infiniteLoop && slidesArrLength > quantityShowSlides;
  //  или ее отсутствия
  const nonInfiniteScroll =
    !infiniteLoop && slidesArrLength > quantityShowSlides;
  //  используем направления автоплея если цикл не бесконечный
  const directionRef = useRef(true);
  const cntrlIntervAutoPlay =useControlInterval({callback:  goPrevSlide, altCallback: goNextSlide, time: autoPlayTime});
  const startIntervalAutoPlay = cntrlIntervAutoPlay.runInterval;
  const stopEdgeIntervalAutoPlay = cntrlIntervAutoPlay.stopInterval;

  useEffect(() => {
    //  меняем направления автоплея если слайдер достиг первого или послед слайда
    //
    // чтобылишний раз юзэффект не работал если стоит бесконечнй цикл или автоплея нет
    //  нам этот юзэффект не нужен
    if (isInfiniteScroll || !autoPlay) return;

    if (indexSlide === slidesArrLength - 1) {
      directionRef.current = false;
    }
    if (indexSlide === 0) {
      directionRef.current = true;
    }
  }, [indexSlide, slidesArrLength, isInfiniteScroll, autoPlay]);
  //  автоматич показ слайдов

  useEffect(() => {
    // autoPlay  переменная должна задаваться обработчиком и если это нужно нам
    // если прогрмно автоматич смена слайдов отключена  или мышка на слайде
    if (!autoPlay || !isAutoPlayState) return;
    // let intervalIdAutoPlay: ReturnType<typeof setInterval>;

    if (isInfiniteScroll) {
      // intervalIdAutoPlay = setInterval(() => {
      //   // идем к след слайду
      //   goNextSlide();
      // }, autoPlayTime);
      // идем к след слайду
      // исправлено
      startIntervalAutoPlay('right');
    }
    if (nonInfiniteScroll) {
      //  если нет бесконечного цикла то ориентиремся на направление хода переключения слайдов
      //  проблема каждый раз при смене слайда создается новый таймер
      // intervalIdAutoPlay = setInterval(() => {
      //   //  в зависимости от флага направления меняем смену слайда в ту или иную сторону
      //   if (directionRef.current) {
      //     // идем к след слайду по направлению
      //     goNextSlide();
      //   }
      //   if (!directionRef.current) {
      //     //  направление противоположное возвращаемся к пред слайду
      //     goPrevSlide();
      //   }
      // }, autoPlayTime);
      if(directionRef.current){
        startIntervalAutoPlay('right');
      }
       if (!directionRef.current) {
         startIntervalAutoPlay('left');
       }
    }
    return () => {
      // выяснитьпочему нужен ?
      stopEdgeIntervalAutoPlay()
    };
  }, [
    autoPlayTime,
    autoPlay,
    isAutoPlayState,
    isInfiniteScroll,
    nonInfiniteScroll,
    goNextSlide,
    goPrevSlide,
    startIntervalAutoPlay,
    stopEdgeIntervalAutoPlay
  ]);
};
