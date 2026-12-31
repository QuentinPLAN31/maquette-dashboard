'use client';
import { useEffect } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';

const BIZ = 'biz_5OA26oU2r9yU91';

function boot() {
  if (typeof window === 'undefined' || window.whop) return;
  /* eslint-disable */
  !function(w,d,s,u,n,a,b){if(w[n])return;a=w[n]={q:[],t:+new Date,s:[],o:u,track:function(){a.q.push([+new Date].concat([].slice.call(arguments)))},setScope:function(){a.s=[].slice.call(arguments).filter(function(x){return typeof x==="string"});a.q.push([+new Date,"setScope"].concat(a.s))},scope:function(){var c=[].slice.call(arguments);return{track:function(){a.q.push([+new Date].concat([].slice.call(arguments)).concat([{__scope:c}]))}}}};b=d.createElement(s);b.async=1;b.src=u+"/s.js";d.getElementsByTagName(s)[0].parentNode.insertBefore(b,d.getElementsByTagName(s)[0])}(window,document,"script","https://t.whop.tw","whop");
  /* eslint-enable */
  window.whop.setScope(BIZ);
}

export default function WhopPixel() {
  const path = usePathname();
  const qs = useSearchParams();
  useEffect(() => {
    boot();
    try { window.whop.track('page'); } catch (e) {}
  }, [path, qs]);
  return null;
}
