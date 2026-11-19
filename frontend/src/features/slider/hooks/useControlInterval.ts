import { useEffect, useRef } from "react";

const LEFT_DIRECTION = 'left';
const RIGHT_DORECTION ='right';
type TDirectionTo = typeof LEFT_DIRECTION | typeof RIGHT_DORECTION;
type dataForInterval = {
  callback: ()=>void;
  altCallback: ()=>void;
  time?: number;
}

type RefCallback = (()=>void) | null;

export const useControlInterval = ({callback, altCallback,  time = 600}:dataForInterval )=>{

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);//   определяем направление движения свайпа
  
  const callbackRef = useRef<RefCallback>(null);

  const altCallbackRef = useRef<RefCallback>(null);

  const dirRef = useRef<TDirectionTo | null>(null);

  const stopInterval = ()=>{
    // очищаем интервал и сбрасываем направление
    const idIntervel = intervalRef.current
    if( idIntervel!== null){
      clearInterval(idIntervel)
      intervalRef.current = null
    }
    // сбрасываем направление
    dirRef.current = null;
  }
  
  const runInterval = (directionTo: TDirectionTo)=>{
  //  если интервал запущеш,ничего не возвращаем
  //  направление совпадает
  //  иначе зачем заново запускать таймер 
    if(intervalRef.current !== null && dirRef.current === directionTo) return;
    // остановим старый интервал 
    stopInterval();
    //  обновляем направление  
    dirRef.current = directionTo
      intervalRef.current = setInterval(()=>{
        if( callbackRef.current  && directionTo === LEFT_DIRECTION){
        callbackRef.current();
      
        }
        if( altCallbackRef.current && directionTo == RIGHT_DORECTION){
          altCallbackRef.current();
        }  
      }, time)

}

  
  //  обновляем коллбэк чтобы не было устаревшего замыкания 
  //  //  при размонтировании очищаем таймер  
  useEffect(()=>{
    callbackRef.current = callback;
    altCallbackRef.current =   altCallback;
    // return(()=>{
    //   // в люб случае при размонтировании убираем таймер
    //    stopInterval();
    // })
  },[callback, altCallback]);

  useEffect(()=>{
    return (()=>{
      // в люб случае при размонтировании убираем таймер
      stopInterval();
    })
  },[])

  return {
    runInterval,
    stopInterval
  }
}