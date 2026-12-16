// A private random code proves ownership. Only the nickname is public.
function gameAccount(root,key,refreshBoard,course){
  const nameKey='mcd_sneak_player_name', tokenKey='sneak_player_token';
  function mount(panel,score){
    const host=panel.querySelector('.account');
    try{localStorage.setItem('sneak_probe','1');localStorage.removeItem('sneak_probe');}
    catch(e){host.textContent='仅本局 · Storage unavailable';return;}

    const message=document.createElement('p');message.setAttribute('role','status');
    let version=0;
    function clear(){message.replaceChildren();host.replaceChildren(message);}
    const namesKey='sneak_known_names';
    function known(){return JSON.parse(localStorage.getItem(namesKey)||'[]');}
    function remember(n){
      localStorage.setItem(namesKey,JSON.stringify([n,...known().filter(x=>x!==n)].slice(0,10)));
    }
    function btn(label,fn,parent=host){
      const b=document.createElement('button');b.type='button';b.textContent=label;if(parent===host)host.insertBefore(b,message);else parent.append(b);
      b.onclick=async()=>{b.disabled=true;try{await fn();}catch(e){message.textContent=e.message;}finally{b.disabled=false;}};
    }
    function input(hint){
      const i=document.createElement('input');i.placeholder=hint;i.setAttribute('aria-label',hint);host.insertBefore(i,message);return i;
    }
    async function sync(n,code,claim){
      const request=++version;
      const current=localStorage.getItem(nameKey);
      const pending=course.score(n,!current);
      const r=await fetch(root+'/rest/v1/rpc/nickname_record',{method:'POST',headers:{apikey:key,'Content-Type':'application/json'},body:JSON.stringify({n,code,claim,pts:pending||null})});
      if(request!==version)return;
      if(!r.ok){const data=await r.json().catch(()=>({}));if(data.message==='Name or code mismatch'){
        const err=Error('此浏览器没有该昵称的使用凭证，请用原浏览器打开。 · Try the original browser.');
        err.mismatch=true;throw err;
      }throw Error('暂未同步，请重试 · Sync unavailable');}
      const data=await r.json();
      if(request!==version)return;
      if(localStorage.getItem(nameKey)!==current||!panel.isConnected)return;
      if(!current)course.adopt(data.nick);
      remember(data.nick);
      localStorage.setItem(nameKey,data.nick);localStorage.setItem(tokenKey,code);

      clear();
      const best=document.createElement('strong');
      best.textContent=data.best===null?'已保存 · Ready':data.previous!=null&&data.best>data.previous?
        '新纪录 · Record  '+data.previous+' → '+data.best:'最高 · Best  '+data.best;
      message.append(data.nick,best);
      btn('切换昵称 · Switch',()=>form(true));
      host.append(host.querySelector('button'));
      if(panel.querySelector('.receipt')||panel.querySelector('.ranks:not([hidden])'))refreshBoard(panel);
    }
    function form(canCancel=false){
      clear();
      message.textContent='本浏览器自动记住昵称 · Saved in this browser';
      const current=localStorage.getItem(nameKey);
      const other=known().filter(n=>n!==current);
      const nick=input('昵称 / Nickname');nick.maxLength=20;
      btn('保存 · Save',async()=>{
        if(!nick.value.trim())throw Error('请输入昵称 · Enter a name');
        const token=localStorage.getItem(tokenKey)||(crypto.randomUUID?crypto.randomUUID():Array.from(crypto.getRandomValues(new Uint8Array(16)),x=>('0'+x.toString(16)).slice(-2)).join(''));
        localStorage.setItem(tokenKey,token);
        const n=nick.value.trim();
        nick.disabled=true;
        try{await sync(n,token,true);}finally{nick.disabled=false;}
      });
      for(const n of other)btn(n,()=>{nick.value=n;nick.focus();});
      if(canCancel)btn('返回 · Back',showDefault);
      nick.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)host.querySelector('button').click();};
    }
    function showDefault(){
      version++;clear();
      const nick=localStorage.getItem(nameKey),code=localStorage.getItem(tokenKey);
      if(nick&&code){
        message.textContent='同步中 · Syncing…';
        sync(nick,code,false).catch(e=>{
          clear();message.textContent=e.message;
          btn('继续用 '+nick+' · Retry',showDefault);
          if(e.mismatch)btn('切换昵称 · Switch',()=>form());
        });
      }else if(score!=null)form();
      else btn('设置昵称 · Player name',form);
    }
    showDefault();
  }
  return {mount};
}
