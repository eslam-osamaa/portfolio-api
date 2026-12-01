import {collection} from './_collection.js';
export const onRequest=collection({key:'courses',fields:{
 title:{label:'Course name',max:120,req:true},provider:{label:'Provider',max:120},date:{label:'Date',max:60},
 description:{label:'Description',max:600},url:{label:'Certificate link',max:300,url:true}}});
