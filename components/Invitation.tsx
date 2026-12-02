'use client';
import type { Invitation } from '@/lib/data';
import { Invite as BirthdayInvite } from './InvitationDesign';
import WeddingExperience from './wedding/WeddingExperience';
import { WeddingPoster } from './wedding/WeddingPoster';
export function Invite({data,compact=false,animated=false,motion=true}:{data:Invitation;compact?:boolean;animated?:boolean;motion?:boolean}){
 if(data.theme==='wedding')return compact?<WeddingPoster data={data}/>:<WeddingExperience data={data} preview/>;
 return <BirthdayInvite data={data} compact={compact} animated={animated} motion={motion}/>;
}
