
import type { THandlersDirections } from "../types";
import { doSwipeBetweenTwoDots } from "../utils/swipe";
import { usePointerAnchor } from "./usePointerAnchor";

// //  доделать разделение


// //  вынести в общие типы для слайдера т к его можно использовать много где
// type SliderHandlers = {
//   forwardCallback: () => void;
//   backCallback: () => void;
// };





type TUseStepSwipePrps = THandlersDirections & {
  threshold: number;
  pointerTypes: string[];
}


export const useStepSwipe = (
  {
    threshold, 
    goNextSlide, 
    goPrevSlide,
    pointerTypes
  }: TUseStepSwipePrps)=>{
  
      // состояние для свайпов - работа с первой координатой касания
      //  например а нажат ли палец
      // const startXRef = useRef<number | null>(null);
      //  стартовая координата точки касания
      const startXAnchor = usePointerAnchor();

         const resetStepCoordinateX = ()=>{
        startXAnchor.reset();
      }

      const setStepCoordinateX = (valueX: number | null)=>{
        
        startXAnchor.set(valueX);
        
      }

      const getStepCoordinateX = ()=>{
        return startXAnchor.get()
      }

      const checkStepCoordinateXNotNull = ()=>{
        return startXAnchor.isNotNull()
      }

    
      

        // определить свайп это или просто тач к примеру с целью остановить ленту
        const handleTouchSwipe = (e: React.PointerEvent<HTMLElement>)=>{
          //  оставим это для move ?
          //  если это не первый палец или реф первой координат тача отсутсвует или устройсов ввода не распознано
          if (
            // это не первое касание
            !e.isPrimary ||
            //  или палец не нажат
            startXAnchor.get() === null ||
            //  защита от непредвиденных устройств напр мыши
            !pointerTypes.includes(e.pointerType) 
            )
           { 
            // 
            startXAnchor.reset();
            return;
          }
      
          // выяисляем тек горизонт позицию
          const currentDirection = e.clientX;
      
          //  считаем разницу чтобы понять нужен ли нам перелистивыние ленты слайдера вообще ?
          const isSwiping = doSwipeBetweenTwoDots(
            {
            currentCoordinate:currentDirection,  
            //  А ЕСЛИПРЕДЫДУЩ КООРДИНАТЫ ДЕЙСТВИТЕЛЬНО НЕТ ?
            lastCoordinate:startXAnchor.get(),
           
            goNextSlide: goNextSlide,
            goPrevSlide: goPrevSlide,
            threshold
            }
          )
      
      if(isSwiping  && startXAnchor.get()!==null) {
        //  обновляем координату если свайп продолжается без "отпускания"
         startXAnchor.set(e.clientX)
      } 
        }


   

      return {
        handleTouchSwipe,
        resetStepCoordinateX,
        setStepCoordinateX,
        getStepCoordinateX,
        checkStepCoordinateXNotNull 
      }
 
}