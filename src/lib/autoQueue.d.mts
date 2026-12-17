import type {Task} from './types';
export function selectQueue(tasks:Task[], projectId?:string, max?:number):string[];
export function runQueue(options:{ids:string[];shouldStop:()=>boolean;eligible:(id:string)=>boolean;execute:(id:string)=>Promise<void>;outcome:(id:string)=>string|undefined;onStep:(id:string,count:number)=>void;delay:()=>Promise<void>}):Promise<{attempted:number;ready:number;blocked:number;skipped:number;stopped:boolean}>;
