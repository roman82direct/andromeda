import type { TDirectionTo, THandlersDirections } from "../types";
import { useControlInterval } from "./useControlInterval";

type TUseRepeatSwipePrps = THandlersDirections & {

  // startRepeatSwipe: ()=>void;
  // stopRepeatSwipe: ()=>void;
}

export const useRepeatSwipe = (
  {
    goNextSlide,
    goPrevSlide
  }:TUseRepeatSwipePrps
)=>{
  
  
    const ctrlIntervEdgeChangeSlide = useControlInterval({callback: goNextSlide, altCallback: goPrevSlide })
   
    const startEdgeInterval = ctrlIntervEdgeChangeSlide.runInterval;
    const stopEdgeInterval = ctrlIntervEdgeChangeSlide.stopInterval;

    const startRepeatSwipe = (directionRepeat: TDirectionTo)=>{
       startEdgeInterval(directionRepeat)
    }

    const stopRepeatSwipe = ()=>{
        stopEdgeInterval();
    }

   

    return {
        startRepeatSwipe,
        stopRepeatSwipe,
    }
}