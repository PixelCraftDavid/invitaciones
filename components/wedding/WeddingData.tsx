'use client';
import {createContext,useContext} from 'react';
import {wedding,type WeddingConfig} from '@/lib/wedding';
import type {Invitation} from '@/lib/data';
export const WeddingData=createContext<{config:WeddingConfig;preview:boolean;invitation?:Invitation;onPersonalize?:()=>void;onExit?:()=>void}>({config:wedding,preview:false});
export const useWeddingData=()=>useContext(WeddingData);
