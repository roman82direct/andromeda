// опорная точка жеста: от неё считается смещение (null = точки нет)

import { useRef } from "react";

export const usePointerAnchor = ()=>{
  
  const anchorRef = useRef<number | null>(null);

  const getCoordinate = ()=>{
    return anchorRef.current || 0
  }

  const setCoordinate = (value: number | null)=>{
    anchorRef.current =  value
  }

  const resetCoordinateToNull = ()=>{
     anchorRef.current = null
  }

  const isSet =()=>{
    // проверка на нечисло нужна ли ?
    return anchorRef.current !== null
  }

  return {
    get: getCoordinate,
    set: setCoordinate,
    reset: resetCoordinateToNull,
    isSet 
  }
}