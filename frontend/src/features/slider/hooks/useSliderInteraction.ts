
import { LEFT_DIRECTION, RIGHT_DORECTION, type THandlersDirections } from "../types";
import { startHandleAutoPlay, stopHandleAutoPlay } from "../utils/pointersHandlers";
import { defineEdgePosition, recordCoordinateFirstTouch} from "../utils/swipe";
import { useRepeatSwipe } from "./useRepeatSwipe";
import { useStepSwipe } from "./useStepSwipe";


// оберни завимисомти хука useControlInterval в useCallback


type ArgsForInteractions = THandlersDirections & {
  // автоплей
  pauseAutoPlay: () => void;
  resumeAutoPlay: () => void;
  // тумблер
  enabled: boolean;

};
// настройки событий 
const POINTER_TYPE_MOUSE = ["mouse"];
const TOUCH_POINTER_TYPES = ["touch", "pen"];
const ALL_POINTER_TYPES = [...POINTER_TYPE_MOUSE, ...TOUCH_POINTER_TYPES];
const SWIPE_THRESHOLD = 30;
const ENTRY_SIZE_EDGE_SLIDER = 48;

export const useSliderInteractions = ({
  pauseAutoPlay,
  resumeAutoPlay,
  enabled,
  goNextSlide,
  goPrevSlide,
}: ArgsForInteractions) => {


const {handleTouchSwipe,  resetStepCoordinateX,   setStepCoordinateX, getStepCoordinateX} = useStepSwipe(
  {
    threshold: SWIPE_THRESHOLD,
    goNextSlide,
    goPrevSlide,
    pointerTypes: TOUCH_POINTER_TYPES
  }
)

const {startRepeatSwipe, stopRepeatSwipe} = useRepeatSwipe({goNextSlide,goPrevSlide})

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
   
    resetStepCoordinateX();
  
    //  остановка движения лента слайдера по краю
    stopRepeatSwipe()

    
  };
  //  начало прикосновения
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    //  необходим захват указателя!!!
    e.currentTarget.setPointerCapture(e.pointerId)


    // 1. запоминаем первую координату 
    const recordingCoordinateX = recordCoordinateFirstTouch(e, TOUCH_POINTER_TYPES, );
   
    setStepCoordinateX(recordingCoordinateX)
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
     
      getStepCoordinateX() === null
  
  
  ) return;
 

 if (edgePosition.isNearLeftEdge) {
 
    startRepeatSwipe(LEFT_DIRECTION);

    
  } else if (edgePosition.isNearRightEdge) {
    startRepeatSwipe(RIGHT_DORECTION);
    
  } 
  else {
    // в любом др случае нам этот таймер не нужен при данном событии
    //  те пока указатель не в краевое зоне ленту крутить не надо
    stopRepeatSwipe();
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
    
   
    resetStepCoordinateX()
      //  в любом непредвиденном случае остановить интервал
    stopRepeatSwipe();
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
