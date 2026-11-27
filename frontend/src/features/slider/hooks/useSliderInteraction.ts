import {  useRef } from "react";
import { startHandleAutoPlay, stopHandleAutoPlay } from "../utils/pointersHandlers";
import { doSwipeBetweenTwoDots, defineEdgePosition, recordCoordinateFirstTouch, defineSwipeDirection } from "../utils/swipe";
import {useControlInterval} from './useControlInterval';
// !!!!!нужен ли здесь вообще захват указателя ?
// https://learn.javascript.ru/coordinates  изучить
// https://chatgpt.com/c/6ad35944-1f58-83ed-86b1-a6b299828b72
// e.currentTarget.getBoundingClientRect() !!!!

//  Замечания:
// 1. в слайдере перепутаны направления при работе с разными функциями
// 2. код слишком сцеплен:
//  - разделение кода на утилиты и кастомные хуки  слишком много действий ? разграничить разные действия в презентере обработчкика
// https://claude.ai/chat/f77c9f2f-051a-4f50-a1e9-b662f0376b50 прочти и исправь ошибку
// оберни завимисомти хука useControlInterval в useCallback
//  - необходиморазделение устройств если мышка то отдельно для нее кнопки
//  - разделение обычного свайпа и свайпа у края, который реализован через интервал
//  - выделение отделльно типизации

// 4. создать сторис под слайдеры - разные версии и выпилить тестовые данные  его из приложения 
// 5. создать тип на   {forwardCallback: () => void;
  //  backCallback: () => void}; передлать везде в томчисле useChange slide
  //  6.  должна ли утилита знать о событии ?
  // doSwipe  заменить , убрать 
  // handleTouchSwipe

type ArgsForInteractions = {
  // автоплей
  pauseAutoPlay: () => void;
  resumeAutoPlay: () => void;
  // тумблер
  enabled: boolean;
  //  обработка переключения слайдов
  forwardCallback: () => void;
  backCallback: () => void;
};
// настройки событий 
const POINTER_TYPE_MOUSE = ["mouse"];
const TOUCH_POINTER_TYPES = ["touch", "pen"];
const ALL_POINTER_TYPES = [...POINTER_TYPE_MOUSE, ...TOUCH_POINTER_TYPES];
const SWIPE_THRESHOLD = 30;
const ENTRY_SIZE_EDGE_SLIDER = 48;
// выделить в типизацию:
// направление движения слайдера
// повтор -требуетсяперенос?!
const LEFT_DIRECTION = 'left';
const RIGHT_DORECTION ='right';
// type TDirectionTo = typeof LEFT_DIRECTION | typeof RIGHT_DORECTION;

//  настроить обработку свайпов - урбать с мышки
export const useSliderInteractions = ({
  pauseAutoPlay,
  resumeAutoPlay,
  enabled,
  forwardCallback,
  backCallback,
}: ArgsForInteractions) => {
// состояние для свайпов - работа с первой координатой касания
//  например а нажат ли палец
const startXRef = useRef<number | null>(null);



//  работа с таймером для повторения перемещенияленты слайдера
//  призажатии у края слайдера

const ctrlIntervEdgeChangeSlide = useControlInterval({callback:forwardCallback, altCallback:backCallback })

const startEdgeInterval = ctrlIntervEdgeChangeSlide.runInterval;
const stopEdgeInterval = ctrlIntervEdgeChangeSlide.stopInterval;
// вынести  в утилиты
  // определить свайп это или просто тач к примеру с целью остановить ленту
  const handleTouchSwipe = (e: React.PointerEvent<HTMLElement>)=>{
    //  оставим это для move ?
    //  если это не первый палец или реф первой координат тача отсутсвует или устройсов ввода не распознано
    if (
      // это не первое касание
      !e.isPrimary ||
      //  или палец не нажат
      startXRef.current === null ||
      //  защита от непредвиденных устройств напр мыши
      !TOUCH_POINTER_TYPES.includes(e.pointerType) 
      )
     { 
      // 
      startXRef.current = null;
      return;
    }

    // выяисляем тек горизонт позицию
    const currentDirection = e.clientX;
    //  считаем разницу чтобы понять нужен ли нам перелистивыние ленты слайдера вообще ?
    const swiping = doSwipeBetweenTwoDots(
    {
            currentCoordinate:currentDirection,  
            lastCoordinate:startXRef.current,
           
            goNextSlide: forwardCallback,
            goPrevSlide: backCallback,
            threshold: SWIPE_THRESHOLD 
            }
    )

if(swiping && startXRef.current!==null) {
  //  обновляем координату если свайп продолжается без "отпускания"
   startXRef.current = e.clientX
} 
  }

  

  //  главные обработчики
  //  для мышки
  const handlePointerEnter = (e: React.PointerEvent<HTMLDivElement>) => {
    //  навели мышку на границы объекта
    //  чтобы остановить автоплей
    stopHandleAutoPlay(e)({
                            stopAutoPlay: pauseAutoPlay, 
                            pointerTypes: POINTER_TYPE_MOUSE 
                        }, enabled);
                  
  };

  const handlePointerLeave = (e: React.PointerEvent<HTMLDivElement>) => {
    //  убрали мышку с границ объекта
    //  возобнолвяем автоплей
    startHandleAutoPlay(e)({
                            runAutoPlay: resumeAutoPlay,
                            pointerTypes: POINTER_TYPE_MOUSE
                          },enabled);
    // останавливаем интервал и обнуляем координату
    // stopEdgeInterval() 
        // startXRef.current = null;
  };
  // конец прикосновения
  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
       // если элемент удерживает захват указателя  то снимаем его
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      // снимаем захват
      // "Если я захватил этот палец — отпускаю его" т е снимаю захват.
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    //  возобновляем автоплей
      startHandleAutoPlay(e)({
                            runAutoPlay: resumeAutoPlay,
                            pointerTypes: TOUCH_POINTER_TYPES
                          },enabled);

    //  очищаем координату первого касания
    startXRef.current = null;
  
    //  остановка движения лента слайдера по краю
    stopEdgeInterval()

    
  };
  //  начало прикосновения
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    //  необходим захват указателя!!!
    e.currentTarget.setPointerCapture(e.pointerId)


    // 1. запоминаем первую координату 
    const recordingCoordinateX = recordCoordinateFirstTouch(e, TOUCH_POINTER_TYPES, );
    startXRef.current = recordingCoordinateX
    // 2. остановка автоплея прикосновением - дотронулись до кокрент
    stopHandleAutoPlay(e)({
                          stopAutoPlay: pauseAutoPlay, 
                          pointerTypes: TOUCH_POINTER_TYPES 
                      },enabled);
                    


  };

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
     

  const edgePosition = defineEdgePosition(e, ENTRY_SIZE_EDGE_SLIDER);

    //  защита от мыши - подумать ?? а если нам нужна будет здесь мышь длячего то ??
 // и  если палец не нажат
  if (!TOUCH_POINTER_TYPES.includes(e.pointerType) ||
      startXRef.current === null
  
  
  ) return;
 
    // console.log(edgePosition)
    // const differencePositions = lastCoordinate - currentCoordinate;
    //  определяем 2 точки касания:
        const currentDot = e.clientX;
        // ошибка здесь координата не обновляе
        const firstDot = startXRef.current;
   const directionTouch =  defineSwipeDirection({currentCoordinate:currentDot,lastCoordinate:firstDot })
   console.log("directionTouch", directionTouch)
 if (edgePosition.isNearLeftEdge && directionTouch === LEFT_DIRECTION) {
 
    startEdgeInterval('left');
    //  обновление первого касания
     startXRef.current = currentDot
  } else if (edgePosition.isNearRightEdge && directionTouch === RIGHT_DORECTION) {
    startEdgeInterval('right');
    //  обновление первого касания
     startXRef.current = currentDot
  } 
  else {
    // в любом др случае нам этот таймер не нужен при данном событии
    //  те пока указатель не в краевое зоне ленту крутить не надо
    stopEdgeInterval();
    //  работает обычный свайп между двумя точками
    handleTouchSwipe(e);
  }
  
   
  } 

  //  отдельно handlerPointerCancel!!!
  const handlePointerCancel = (e:React.PointerEvent<HTMLDivElement>) => {
    //  в любом случае возобновляем автоплей как дефолтное состояние 
    if(ALL_POINTER_TYPES.includes(e.pointerType)){
      resumeAutoPlay();
    }
    
    //  сбрасиываем первую координату свайпа
    startXRef.current = null;

      //  в любом непредвиденном случае остановить интервал
    // stopEdgeInterval();
  };

  return {
    onPointerEnter: handlePointerEnter,
    onPointerLeave: handlePointerLeave,
    onPointerUp: handlePointerUp,
    onPointerDown: handlePointerDown,
    onPointerCancel: handlePointerCancel, 
    onPointerMove: handlePointerMove
  };
};
