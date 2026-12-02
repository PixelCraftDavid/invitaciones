'use client';
import {createContext,useContext} from 'react';
import {useReducedMotion} from 'motion/react';
export const WeddingMotionPreference=createContext(false);
export function useWeddingReducedMotion(){const system=useReducedMotion();const paused=useContext(WeddingMotionPreference);return !!system||paused;}
