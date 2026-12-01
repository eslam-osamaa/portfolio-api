import {collection} from './_collection.js';
export const onRequest=collection({key:'experience',fields:{
 role:{label:'Job title',max:120,req:true},company:{label:'Company',max:120,req:true},period:{label:'Period',max:60},
 description:{label:'Description',max:800}}});
