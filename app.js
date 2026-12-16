
'use strict';

const $=id=>document.getElementById(id), book=window.BOOK, N=book.length, KEY='adjustment-clinical-v1';
const chapters=[[1,'表紙'],[2,'本書の使い方'],[3,'目次'],[4,'01 投球障害総論'],[8,'02 機能解剖学・肩'],[15,'03 機能解剖学・肘'],[21,'04 組織損傷と治癒'],[24,'05 投球バイオメカニクス'],[28,'06 投球障害肩'],[37,'07 投球障害肘'],[45,'08 臨床的評価法'],[53,'09 画像診断の基礎'],[55,'10 リハビリテーション'],[59,'11 投球・競技復帰'],[63,'12 ケーススタディ'],[69,'付録・記録シート'],[74,'参考文献'],[77, "第13章　臨床評価・特殊テストアトラス"],[78, "症状から評価を選ぶ：肩"],[79, "症状から評価を選ぶ：肘"],[80, "症状から評価を選ぶ：頸部・神経"],[81, "検査精度と結果の読み方"],[82, "01  Full can test"],[83, "02  Empty can test（Jobe test）"],[84, "03  Lift-off test"],[85, "04  Belly press test"],[86, "05  Bear hug test"],[87, "06  外旋抵抗テスト（Resisted external rotation）"],[88, "07  External rotation lag sign"],[89, "08  Hornblower sign"],[90, "09  Drop arm test"],[91, "10  Painful arc"],[92, "11  Neer test"],[93, "12  Hawkins-Kennedy test"],[94, "13  Speed test"],[95, "14  Yergason test"],[96, "15  O’Brien test（Active compression）"],[97, "16  Biceps load II test"],[98, "17  Anterior apprehension test"],[99, "18  Relocation test"],[100, "19  Sulcus sign"],[101, "20  Load and shift test"],[102, "21  Cross-body adduction test"],[103, "22  Scapular assistance test（SAT）"],[104, "23  Scapular retraction test（SRT）"],[105, "24  Valgus stress test"],[106, "25  Moving valgus stress test"],[107, "26  Milking maneuver"],[108, "27  手関節屈曲抵抗テスト"],[109, "28  前腕回内抵抗テスト"],[110, "29  Extension impingement test"],[111, "30  Radiocapitellar compression test"],[112, "31  Cozen test"],[113, "32  Tinel sign（肘部管）"],[114, "33  Elbow flexion test"],[115, "34  Spurling test"],[116, "35  Cervical distraction test"],[117, "36  ULNT1（上肢神経動態テスト）"],[118, "37  Shoulder abduction relief sign"],[119, "選定演習：肩の3症例"],[120, "選定演習：肘・頸部の3症例"],[121, "評価選定・記録シート"],[122, "第13章　関連文献"],[123, "第13章　関連文献"]];
const colors=['yellow','green','blue','pink','underline'];
const fresh=()=>({version:1,page:1,marks:[],bookmarks:[],read:[],memos:{},dark:false});
let state=fresh(), selection=null, original=true;
const reader=$('reader');

function validate(s){
  if(!s||s.version!==1||!Number.isInteger(s.page)||s.page<1||s.page>N||!Array.isArray(s.marks)||!Array.isArray(s.bookmarks)||!Array.isArray(s.read)||!s.memos||typeof s.memos!=='object')throw Error('形式が異なります');
  const validPage=p=>Number.isInteger(p)&&p>=1&&p<=N;
  if(!s.bookmarks.every(validPage)||!s.read.every(validPage)||!s.marks.every(m=>m&&validPage(m.page)&&Number.isInteger(m.start)&&Number.isInteger(m.end)&&m.start>=0&&m.end>m.start&&m.end<=book[m.page-1].length&&colors.includes(m.color)&&typeof m.id==='string'&&typeof m.note==='string')||!Object.entries(s.memos).every(([k,v])=>validPage(Number(k))&&typeof v==='string'))throw Error('記録が不正です');
  return {
    version:1,
    page:s.page,
    marks:s.marks,
    bookmarks:[...new Set(s.bookmarks)],
    read:[...new Set(s.read)],
    memos:s.memos,
    dark:!!s.dark
  };
}

function status(s){
  $('status').textContent=s;
}

try{
  const raw=localStorage.getItem(KEY);
  if(raw)state=validate(JSON.parse(raw));
}catch(e){
  status('保存済み記録を読み込めませんでした。');
}

function save(){
  try{
    localStorage.setItem(KEY,JSON.stringify(state));
    return true;
  }catch(e){
    status('保存できません。管理からバックアップしてください。');
    return false;
  }
}

function el(tag,text,cls){
  const a=document.createElement(tag);
  if(text!==undefined)a.textContent=text;
  if(cls)a.className=cls;
  return a;
}

function btn(text,fn){
  const a=el('button',text);
  a.addEventListener('click',fn);
  return a;
}

function renderText(){
  const t=book[state.page-1];
  const ms=state.marks.filter(m=>m.page===state.page);
  const points=[...new Set([0,t.length,...ms.flatMap(m=>[m.start,m.end])])].sort((a,b)=>a-b);

  reader.replaceChildren();

  for(let i=0;i<points.length-1;i++){
    const a=points[i];
    const b=points[i+1];
    const active=ms.filter(m=>m.start<=a&&m.end>=b);
    const last=active.filter(m=>m.color!=='underline').at(-1);

    const node=el(
      last?'mark':'span',
      t.slice(a,b),
      [
        last?.color,
        active.some(m=>m.color==='underline')?'underline':''
      ].filter(Boolean).join(' ')
    );

    reader.append(node);
  }
}

function render(){
  selection=null;
  renderText();

  $('pageNum').value=state.page;
  $('progress').value=state.read.length;
  $('progress').max=N;
  $('progress').title=`学習済み ${state.read.length}/${N}`;

  $('bookmark').setAttribute(
    'aria-pressed',
    state.bookmarks.includes(state.page)
  );

  $('bookmark').textContent=
    state.bookmarks.includes(state.page)
      ?'しおり解除'
      :'しおり';

  $('pageMemo').value=state.memos[state.page]||'';
  $('readCheck').checked=state.read.includes(state.page);

  for(const id of ['prev','prev2']){
    $(id).disabled=state.page===1;
  }

  for(const id of ['next','next2']){
    $(id).disabled=state.page===N;
  }

  const url=`pages/${String(state.page).padStart(3,'0')}.webp`;

  $('pageImage').src=url;
  $('imageLink').href=url;

  $('reader').hidden=original;
  $('tools').hidden=original;
  $('facsimile').hidden=!original;

  const visualWrap=$('visualWrap');

  if(visualWrap){
    visualWrap.hidden=!original;
  }

  $('layout').textContent=
    original?'本文表示':'原本表示';

  document.body.classList.toggle('dark',state.dark);

  renderFigure();
}

function go(p){
  if(!Number.isFinite(p))return;

  state.page=Math.max(
    1,
    Math.min(N,Math.trunc(p))
  );

  save();
  render();
  window.scrollTo(0,0);
}

function capture(){
  const s=window.getSelection();

  if(!s||s.isCollapsed||!s.rangeCount)return;

  const r=s.getRangeAt(0);

  if(
    !reader.contains(r.startContainer)||
    !reader.contains(r.endContainer)
  )return;

  const a=r.cloneRange();

  a.selectNodeContents(reader);
  a.setEnd(r.startContainer,r.startOffset);

  const start=a.toString().length;
  const end=start+r.toString().length;

  if(end>start&&end<=book[state.page-1].length){
    selection={
      page:state.page,
      start,
      end
    };
  }
}

document.addEventListener('selectionchange',capture);

$('tools').addEventListener('pointerdown',capture);

$('tools').addEventListener('mousedown',e=>{
  if(e.target.closest('button'))e.preventDefault();
});

function addMark(color,note=''){
  capture();

  if(!selection||selection.page!==state.page){
    status('先に本文の文字を選択してください。');
    return false;
  }

  state.marks.push({
    ...selection,
    color,
    note,
    id:crypto.randomUUID?.()||`${Date.now()}-${Math.random()}`
  });

  const ok=save();

  window.getSelection()?.removeAllRanges();

  selection=null;

  renderText();

  if(ok)status('学習記録を保存しました。');

  return true;
}

for(const b of document.querySelectorAll('[data-color]')){
  b.onclick=()=>addMark(b.dataset.color);
}

$('addMemo').onclick=()=>{
  capture();

  if(!selection){
    status('先に本文の文字を選択してください。');
    return;
  }

  const note=prompt('選択箇所へのメモ');

  if(note!==null)addMark('yellow',note);
};

for(const id of ['prev','prev2']){
  $(id).onclick=()=>go(state.page-1);
}

for(const id of ['next','next2']){
  $(id).onclick=()=>go(state.page+1);
}

$('pageNum').onchange=()=>{
  go(Number($('pageNum').value));
};

$('layout').onclick=()=>{
  original=!original;
  render();
};

$('themeBtn').onclick=()=>{
  state.dark=!state.dark;
  document.body.classList.toggle('dark',state.dark);
  save();
};

$('bookmark').onclick=()=>{
  const p=state.page;

  state.bookmarks=state.bookmarks.includes(p)
    ?state.bookmarks.filter(x=>x!==p)
    :[...state.bookmarks,p];

  save();
  render();
};

$('pageMemo').oninput=()=>{
  state.memos[state.page]=$('pageMemo').value;
  save();
};

$('readCheck').onchange=()=>{
  const p=state.page;

  state.read=$('readCheck').checked
    ?[...new Set([...state.read,p])]
    :state.read.filter(x=>x!==p);

  save();

  $('progress').value=state.read.length;
};

function panel(title){
  $('panelTitle').textContent=title;
  $('panelBody').replaceChildren();

  if(!$('panel').open){
    $('panel').showModal();
  }

  return $('panelBody');
}

function jump(p){
  $('panel').close();
  go(p);
}

$('closePanel').onclick=()=>{
  $('panel').close();
};

$('tocBtn').onclick=()=>{
  const b=panel('目次');

  for(const [p,t] of chapters){
    const d=el('div',undefined,'entry');

    d.append(
      btn(`${t}　p.${p}`,()=>jump(p))
    );

    b.append(d);
  }
};

$('searchBtn').onclick=()=>{
  const b=panel('全文検索');
  const input=el('input');

  input.type='search';
  input.placeholder='疾患名・英語・略称';
  input.className='search-input';

  const out=el('div');

  b.append(input,out);

  input.oninput=()=>{
    out.replaceChildren();

    const q=input.value.trim().toLowerCase();

    if(!q)return;

    let count=0;

    book.forEach((t,i)=>{
      const pos=t.toLowerCase().indexOf(q);

      if(pos<0)return;

      count++;

      const d=el('div',undefined,'entry');

      d.append(
        btn(`p.${i+1}`,()=>jump(i+1)),
        el(
          'p',
          t.slice(
            Math.max(0,pos-45),
            pos+q.length+65
          )
        )
      );

      out.append(d);
    });

    out.prepend(
      el('p',`${count} ページ該当`)
    );
  };

  input.focus();
};

function records(){
  const b=panel('学習記録');

  b.append(
    el(
      'p',
      `学習済み ${state.read.length} / ${N} ページ（${Math.round(state.read.length/N*100)}%）`
    ),
    el('h3','しおり')
  );

  for(const p of [...state.bookmarks].sort((a,b)=>a-b)){
    b.append(
      btn(`p.${p}`,()=>jump(p))
    );
  }

  b.append(
    el('h3','マーカー・下線・選択メモ')
  );

  for(const m of [...state.marks].sort((a,b)=>a.page-b.page||a.start-b.start)){
    const d=el('div',undefined,'entry');

    d.append(
      btn(`p.${m.page}`,()=>jump(m.page)),
      el(
        'p',
        book[m.page-1].slice(m.start,m.end),
        m.color
      ),
      el('p',m.note),

      btn('メモ編集',()=>{
        const n=prompt('メモ',m.note);

        if(n!==null){
          m.note=n;
          save();
          records();
        }
      }),

      btn('削除',()=>{
        if(confirm('この記録を削除しますか？')){
          state.marks=state.marks.filter(x=>x.id!==m.id);
          save();
          renderText();
          records();
        }
      })
    );

    b.append(d);
  }

  b.append(
    el('h3','ページメモ')
  );

  for(const [p,t] of Object.entries(state.memos)){
    if(t.trim()){
      const d=el('div',undefined,'entry');

      d.append(
        btn(`p.${p}`,()=>jump(Number(p))),
        el('p',t)
      );

      b.append(d);
    }
  }
}

$('notesBtn').onclick=records;

$('backupBtn').onclick=()=>{
  const b=panel('管理・バックアップ');

  b.append(
    btn(
      '私的学習用図版を読み込む・管理する',
      figureImportPanel
    )
  );

  b.append(
    el(
      'p',
      '記録はこの端末・ブラウザ内に保存します。端末間同期はありません。定期的にバックアップしてください。'
    )
  );

  b.append(
    btn('記録をJSONで書き出す',()=>{
      const u=URL.createObjectURL(
        new Blob(
          [JSON.stringify(state,null,2)],
          {type:'application/json'}
        )
      );

      const a=el('a');

      a.href=u;
      a.download='clinical-library-backup.json';
      a.click();

      setTimeout(
        ()=>URL.revokeObjectURL(u),
        1000
      );
    })
  );

  const input=el('input');

  input.type='file';
  input.accept='.json,application/json';

  input.onchange=async()=>{
    try{
      const s=validate(
        JSON.parse(
          await input.files[0].text()
        )
      );

      if(confirm('現在の記録をバックアップの内容で置き換えますか？')){
        state=s;

        const ok=save();

        render();

        $('panel').close();

        if(ok){
          status('バックアップを復元しました。');
        }
      }
    }catch(e){
      alert('復元できません：'+e.message);
    }
  };

  b.append(
    el('p','JSONバックアップから復元'),
    input
  );

  const a=el('a','原本PDFを開く');

  a.href='original.pdf';
  a.target='_blank';
  a.rel='noopener';

  b.append(
    el('p'),
    a,
    el(
      'p',
      'iPhone / iPad：Safariの共有メニューから「ホーム画面に追加」。初回はオンラインで全教材を保存してください。'
    )
  );
};

/* Clinical Library v3.2
   Private Visual Atlas
   Existing IndexedDB preserved
*/

const FIGDB='adjustment-clinical-figures-v3';
const FIGSTORE='packs';

let visualPack=new Map();
let visualReady=false;

function openFigureDB(){
  return new Promise((resolve,reject)=>{
    const r=indexedDB.open(FIGDB,1);

    r.onupgradeneeded=()=>{
      if(!r.result.objectStoreNames.contains(FIGSTORE)){
        r.result.createObjectStore(FIGSTORE);
      }
    };

    r.onsuccess=()=>{
      resolve(r.result);
    };

    r.onerror=()=>{
      reject(r.error);
    };

    r.onblocked=()=>{
      reject(
        Error('図版保存領域を開けません')
      );
    };
  });
}

async function figureDB(mode,operation){
  const db=await openFigureDB();

  return new Promise((resolve,reject)=>{
    try{
      const tx=db.transaction(FIGSTORE,mode);
      const r=operation(tx.objectStore(FIGSTORE));

      let value;

      r.onsuccess=()=>{
        value=r.result;
      };

      tx.oncomplete=()=>{
        db.close();
        resolve(value);
      };

      tx.onerror=tx.onabort=()=>{
        db.close();

        reject(
          tx.error||
          r.error||
          Error('図版保存失敗')
        );
      };
    }catch(e){
      db.close();
      reject(e);
    }
  });
}

function validateFigurePack(p){
  if(
    !p||
    p.format!=='clinical-library-figures-v3'||
    p.version!==1||
    !Array.isArray(p.figures)||
    p.figures.length!==37
  ){
    throw Error('37項目の専用図版JSONを選択してください');
  }

  const seen=new Set();

  for(const f of p.figures){
    if(
      !f||
      !Number.isInteger(f.page)||
      f.page<82||
      f.page>118||
      seen.has(f.page)||
      f.file!==`test-${String(f.page-81).padStart(3,'0')}.webp`||
      typeof f.name!=='string'||
      typeof f.data!=='string'||
      f.data.length>3000000||
      !/^data:image\/webp;base64,[A-Za-z0-9+/]+={0,2}$/.test(f.data)
    ){
      throw Error('図版データが不正です');
    }

    seen.add(f.page);
  }

  return p;
}

function setFigurePack(p){
  visualPack=new Map(
    p.figures.map(f=>[f.page,f])
  );

  visualReady=true;

  renderFigure();
}

/* v3.2
   原本表示：見開きレイアウト
   本文表示：本文上部に図版を配置
*/

function renderFigure(){
  const visible=state.page>=82&&state.page<=118;

  const section=$('figurePanel');
  const img=$('figureImage');
  const visualWrap=$('visualWrap');
  const facsimile=$('facsimile');

  const f=visualPack.get(state.page);

  if(original){

    if(visualWrap){

      if(section.parentElement!==visualWrap){
        visualWrap.append(section);
      }

    }else{

      if(facsimile.nextElementSibling!==section){
        facsimile.after(section);
      }

    }

  }else{

    if(reader.previousElementSibling!==section){
      reader.before(section);
    }

  }

  section.hidden=!visible;

  $('figureZoom').hidden=!visible||!f;
  $('figureImportBtn').hidden=!!f;

  img.hidden=!visible||!f;

  if(visible&&f){

    if(img.getAttribute('src')!==f.data){
      img.src=f.data;
    }

    img.alt=f.name+' — 学習用参考図版';

    $('figureStatus').textContent=
      `図版 ${state.page-81}/37`;

  }else{

    img.removeAttribute('src');

    $('figureStatus').textContent=
      visualReady
        ?'私的学習用図版JSONを読み込むと表示されます。'
        :'図版データを確認中…';

  }
}

function showFigure(){
  const f=visualPack.get(state.page);

  if(!f)return;

  const b=panel(f.name);

  $('panel').classList.add('figure-open');

  const img=el(
    'img',
    undefined,
    'figure-zoom'
  );

  img.src=f.data;
  img.alt=f.name;

  b.append(img);
}

$('figureZoom').onclick=showFigure;
$('figureImage').onclick=showFigure;

$('panel').addEventListener('close',()=>{
  $('panel').classList.remove('figure-open');
});

function figureImportPanel(){
  const b=panel('私的学習用図版の管理');

  b.append(
    el(
      'p',
      '図版JSONを1回読み込むと、このブラウザ内だけに保存されます。公開サーバーには送信されません。'
    ),
    el(
      'p',
      `保存済み：${visualPack.size} / 37`
    )
  );

  const input=el('input');

  input.type='file';
  input.accept='.json,application/json';

  input.onchange=async()=>{
    try{
      const file=input.files[0];

      if(!file)return;

      if(file.size>30*1024*1024){
        throw Error('ファイルが大きすぎます');
      }

      const p=validateFigurePack(
        JSON.parse(
          await file.text()
        )
      );

      await figureDB(
        'readwrite',
        s=>s.put(p,'active')
      );

      setFigurePack(p);

      $('panel').close();

      status('私的学習用図版37ページを端末内に保存しました。');

    }catch(e){

      alert('読み込みできません：'+e.message);

    }
  };

  b.append(
    input,

    btn('端末内の図版を削除',async()=>{

      if(!confirm('図版のみ削除します。マーカーや学習メモは保持されます。')){
        return;
      }

      try{

        await figureDB(
          'readwrite',
          s=>s.delete('active')
        );

        visualPack.clear();

        visualReady=true;

        renderFigure();

        $('panel').close();

        status('図版を削除しました。');

      }catch(e){

        alert('削除できません：'+e.message);

      }
    }),

    el(
      'p',
      '医療監修前。元画像の公開・転載の許諾は未確認です。図版JSONはGitHubなどに公開しないでください。'
    )
  );
}

$('figureImportBtn').onclick=figureImportPanel;

async function loadFigures(){
  try{

    const p=await figureDB(
      'readonly',
      s=>s.get('active')
    );

    if(p){

      setFigurePack(
        validateFigurePack(p)
      );

    }else{

      visualReady=true;

      renderFigure();

    }

  }catch(e){

    visualReady=true;

    renderFigure();

    status('図版保存領域を読み込めません。管理から再読み込みしてください。');

  }
}

/* Application initialization */

render();

loadFigures();

if(
  'serviceWorker'in navigator&&
  location.protocol!=='file:'
){

  navigator.serviceWorker
    .register('./sw.js')
    .then(()=>navigator.serviceWorker.ready)
    .then(()=>{
      status('オフライン教材の準備完了。');
    })
    .catch(()=>{
      status('オフライン保存に失敗しました。オンラインで再読み込みしてください。');
    });

}else{

  status('ローカル閲覧モード。オフラインPWA機能はHTTPSで利用できます。');

}


/* ========================================
   Clinical Library v3.3
   Display Mode Controller
   ======================================== */

let displayModeV33='auto';

function hasAtlasV33(){
  return (
    state.page>=82 &&
    state.page<=118 &&
    visualPack.has(state.page)
  );
}

function activeModeV33(){

  if(displayModeV33==='text'){
    return 'text';
  }

  if(displayModeV33==='original'){
    return 'original';
  }

  return hasAtlasV33()
    ? 'figure'
    : 'original';

}

function renderDisplayV33(){

  const mode=activeModeV33();

  const section=$('figurePanel');
  const img=$('figureImage');
  const wrap=$('visualWrap');
  const facsimile=$('facsimile');

  const isTest=
    state.page>=82 &&
    state.page<=118;

  const f=visualPack.get(state.page);

  if(section.parentElement!==wrap){
    wrap.append(section);
  }

  original=mode!=='text';

  reader.hidden=mode!=='text';

  $('tools').hidden=mode!=='text';

  wrap.hidden=mode==='text';

  facsimile.hidden=mode!=='original';

  section.hidden=!(
    mode==='figure' ||
    (
      mode==='original' &&
      isTest &&
      !f
    )
  );

  $('figureZoom').hidden=
    mode!=='figure' || !f;

  $('figureImportBtn').hidden=!!f;

  img.hidden=mode!=='figure' || !f;

  if(mode==='figure' && f){

    if(img.getAttribute('src')!==f.data){
      img.src=f.data;
    }

    img.alt=
      f.name+' — 学習用参考図版';

    $('figureStatus').textContent=
      `図版 ${state.page-81}/37`;

  }else{

    img.removeAttribute('src');

    $('figureStatus').textContent=
      visualReady
        ? '私的学習用図版JSONを読み込むと表示されます。'
        : '図版データを確認中…';

  }

  if(mode==='figure'){

    $('layout').textContent='原本表示';

  }else if(mode==='original'){

    $('layout').textContent='本文表示';

  }else{

    $('layout').textContent=
      hasAtlasV33()
        ? '図版表示'
        : '原本表示';

  }

}

renderFigure=renderDisplayV33;

$('layout').onclick=()=>{

  const mode=activeModeV33();

  if(mode==='figure'){

    displayModeV33='original';

  }else if(mode==='original'){

    displayModeV33='text';

  }else{

    displayModeV33='auto';

  }

  render();

  window.scrollTo(0,0);

};

go=function(p){

  if(!Number.isFinite(p))return;

  state.page=Math.max(
    1,
    Math.min(N,Math.trunc(p))
  );

  displayModeV33='auto';

  save();

  render();

  window.scrollTo(0,0);

};

render();


/* Clinical Library v3.4 — continuous page viewer */

(()=>{
  const d=el('dialog',undefined,'cl-viewer');
  d.setAttribute('aria-label','拡大閲覧');
  const bar=el('div',undefined,'cl-viewer-bar');
  const count=el('strong','');
  const prev=btn('前頁',()=>turn(-1));
  const next=btn('次頁',()=>turn(1));
  const minus=btn('−',()=>zoomTo(scale/1.25));
  const fit=btn('全体',()=>zoomTo(1));
  const plus=btn('＋',()=>zoomTo(scale*1.25));
  const close=btn('閉じる',()=>d.close());
  const area=el('div',undefined,'cl-viewer-area');
  const stage=el('div',undefined,'cl-viewer-stage');
  const hint=el('small','左右スワイプ：ページ移動（全体表示時）／拡大中は前頁・次頁ボタン');

  bar.append(prev,count,next,minus,fit,plus,close);
  area.append(stage);
  d.append(bar,area,hint);
  document.body.append(d);

  let scale=1,base=1,img=null,gesture=null,generation=0;
  let sourceMode='auto';

  function measure(reset=false){
    if(!img||!img.naturalWidth||!d.open)return;

    base=Math.max(1,Math.min(
      area.clientWidth,
      img.naturalWidth,
      area.clientHeight*img.naturalWidth/img.naturalHeight
    ));

    img.style.width=`${Math.round(base*scale)}px`;

    if(reset){
      area.scrollLeft=Math.max(0,(area.scrollWidth-area.clientWidth)/2);
      area.scrollTop=0;
    }
  }

  function zoomTo(value,x=area.clientWidth/2,y=area.clientHeight/2){
    if(!img||!img.naturalWidth)return;

    const old=img.getBoundingClientRect();
    const a=area.getBoundingClientRect();

    const fx=(a.left+x-old.left)/Math.max(1,old.width);
    const fy=(a.top+y-old.top)/Math.max(1,old.height);

    scale=Math.max(1,Math.min(5,value));

    measure();

    const r=img.getBoundingClientRect();

    area.scrollLeft+=r.left+fx*r.width-a.left-x;
    area.scrollTop+=r.top+fy*r.height-a.top-y;

    if(scale===1){
      area.scrollLeft=0;
      area.scrollTop=0;
    }

    fit.textContent=scale===1
      ?'全体'
      :`${Math.round(scale*100)}%`;
  }

  function show(){
    const token=++generation;
    const f=sourceMode==='original'
      ?null
      :visualPack.get(state.page);

    count.textContent=`${state.page} / ${N}`;
    prev.disabled=state.page===1;
    next.disabled=state.page===N;

    stage.replaceChildren();

    img=el('img');
    img.alt=f?f.name:`原本 p.${state.page}`;
    img.draggable=false;

    const current=img;

    current.onload=()=>{
      if(token===generation)measure(true);
    };

    current.onerror=()=>{
      if(token===generation){
        stage.replaceChildren(
          el('p','画像を読み込めません。オンライン接続をご確認ください。')
        );
      }
    };

    stage.append(current);

    current.src=f
      ?f.data
      :`pages/${String(state.page).padStart(3,'0')}.webp`;

    if(current.complete&&current.naturalWidth){
      measure(true);
    }
  }

  function openViewer(mode='auto'){
    sourceMode=mode;
    scale=1;
    fit.textContent='全体';

    if(!d.open)d.showModal();

    show();
  }

  function turn(delta){
    const p=state.page+delta;

    if(p<1||p>N)return;

    sourceMode='auto';

    go(p);
    show();
  }

  function point(t){
    return {x:t.clientX,y:t.clientY};
  }

  function distance(a,b){
    return Math.hypot(a.x-b.x,a.y-b.y);
  }

  function center(a,b){
    const r=area.getBoundingClientRect();

    return {
      x:(a.x+b.x)/2-r.left,
      y:(a.y+b.y)/2-r.top
    };
  }

  area.addEventListener('touchstart',e=>{
    if(e.touches.length===1){

      const p=point(e.touches[0]);

      gesture={
        start:p,
        last:p,
        initial:scale,
        multi:false
      };

    }else if(e.touches.length>=2){

      const a=point(e.touches[0]);
      const b=point(e.touches[1]);

      gesture={
        multi:true,
        distance:distance(a,b),
        initial:scale
      };

    }
  },{passive:true});

  area.addEventListener('touchmove',e=>{
    if(!gesture)return;

    if(e.cancelable)e.preventDefault();

    if(e.touches.length>=2){

      const a=point(e.touches[0]);
      const b=point(e.touches[1]);

      if(!gesture.multi){
        gesture={
          multi:true,
          distance:distance(a,b),
          initial:scale
        };
      }

      const c=center(a,b);

      zoomTo(
        gesture.initial*distance(a,b)/Math.max(1,gesture.distance),
        c.x,
        c.y
      );

    }else if(e.touches.length===1){

      const p=point(e.touches[0]);

      if(gesture.last&&scale>1){
        area.scrollLeft+=gesture.last.x-p.x;
        area.scrollTop+=gesture.last.y-p.y;
      }

      gesture.last=p;

    }
  },{passive:false});

  area.addEventListener('touchend',e=>{
    if(!gesture)return;

    if(e.touches.length){
      gesture.multi=true;
      gesture.last=point(e.touches[0]);
      return;
    }

    const g=gesture;
    gesture=null;

    if(g.multi||g.initial!==1||scale!==1||!g.start)return;

    const p=point(e.changedTouches[0]);
    const dx=p.x-g.start.x;
    const dy=p.y-g.start.y;

    if(
      Math.abs(dx)>65&&
      Math.abs(dx)>Math.abs(dy)*1.4
    ){

      if(e.cancelable)e.preventDefault();

      turn(dx<0?1:-1);

    }else if(Math.hypot(dx,dy)<12){

      const r=area.getBoundingClientRect();
      const x=p.x-r.left;

      if(x<r.width*.15||x>r.width*.85){

        if(e.cancelable)e.preventDefault();

        turn(x<r.width*.15?-1:1);

      }
    }
  },{passive:false});

  area.addEventListener('touchcancel',()=>{
    gesture=null;
  });

  d.addEventListener('keydown',e=>{
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
      e.preventDefault();
      turn(e.key==='ArrowLeft'?-1:1);
    }
  });

  d.addEventListener('close',()=>{
    gesture=null;
    ++generation;
    stage.replaceChildren();
    img=null;
  });

  window.addEventListener('resize',()=>{
    if(d.open)measure();
  });

  $('imageLink').onclick=e=>{
    e.preventDefault();
    openViewer('original');
  };

  $('figureImage').onclick=()=>openViewer();

  $('figureZoom').onclick=()=>openViewer();

  const expand=btn(
    '拡大閲覧',
    ()=>openViewer(
      activeModeV33()==='original'
        ?'original'
        :'auto'
    )
  );

  $('layout').after(expand);

  // 通常閲覧時のスワイプ操作

  let start=null;
  let blocked=false;
  let suppressUntil=0;

  const main=document.querySelector('main');

  main.addEventListener('touchstart',e=>{

    if(e.touches.length!==1){
      start=null;
      blocked=true;
      return;
    }

    blocked=false;

    if(
      !e.target.closest('#visualWrap,#reader')||
      e.target.closest('button,input,textarea')
    ){
      start=null;
      return;
    }

    start={
      ...point(e.touches[0]),
      time:Date.now()
    };

  },{passive:true});

  main.addEventListener('touchmove',e=>{

    if(e.touches.length!==1){
      start=null;
      blocked=true;
    }

  },{passive:true});

  main.addEventListener('touchcancel',()=>{
    start=null;
    blocked=true;
  });

  main.addEventListener('touchend',e=>{

    if(!start||blocked||e.touches.length)return;

    const s=start;
    start=null;

    if(
      window.getSelection()?.toString()||
      (window.visualViewport?.scale||1)>1.01
    )return;

    const p=point(e.changedTouches[0]);
    const dx=p.x-s.x;
    const dy=p.y-s.y;

    if(
      Date.now()-s.time<800&&
      Math.abs(dx)>70&&
      Math.abs(dx)>Math.abs(dy)*1.5
    ){

      if(e.cancelable)e.preventDefault();

      suppressUntil=Date.now()+350;

      go(state.page+(dx<0?1:-1));

    }

  },{passive:false});

  main.addEventListener('click',e=>{

    if(Date.now()<suppressUntil){
      e.preventDefault();
      e.stopImmediatePropagation();
    }

  },true);

})();


/* ========================================
   Clinical Library v3.5
   Application Update Manager
   ======================================== */

(()=>{

  'use strict';

  const APP_VERSION='3.5';

  const header=document.querySelector('header');
  const nav=header.querySelector('nav');

  if(document.getElementById('clUpdateBtn'))return;

  /* Version label */

  const versionLabel=document.createElement('small');

  versionLabel.id='clAppVersion';
  versionLabel.className='cl-app-version';

  versionLabel.textContent=`v${APP_VERSION}`;

  const brand=header.querySelector('small');

  if(brand){
    brand.after(versionLabel);
  }else{
    header.prepend(versionLabel);
  }

  /* Update button */

  const updateButton=document.createElement('button');

  updateButton.id='clUpdateBtn';
  updateButton.type='button';
  updateButton.textContent='最新版に更新';

  nav.append(updateButton);

  /* Update status */

  const updateStatus=document.createElement('small');

  updateStatus.id='clUpdateStatus';
  updateStatus.setAttribute('role','status');

  updateStatus.textContent='更新状態を確認中…';

  nav.after(updateStatus);

  function message(text){

    updateStatus.textContent=text;

  }

  if(!('serviceWorker'in navigator)){

    message('この環境では自動更新を利用できません。');

    updateButton.disabled=true;

    return;

  }

  let registration=null;
  let checking=false;
  let reloading=false;
  let hadController=!!navigator.serviceWorker.controller;
  let lastCheck=0;

  const watchedWorkers=new WeakSet();

  /* Reload without deleting learning records */

  function reloadApplication(){

    if(reloading)return;

    reloading=true;

    message('新しいバージョンを読み込んでいます…');

    updateButton.disabled=true;

    window.location.reload();

  }

  /* Detect active Service Worker replacement */

  navigator.serviceWorker.addEventListener(
    'controllerchange',
    ()=>{

      if(hadController){

        reloadApplication();

      }else{

        hadController=true;

        message(
          navigator.onLine
            ?`v${APP_VERSION}・閲覧可能`
            :`v${APP_VERSION}・オフライン`
        );

      }

    }
  );

  /* Get Service Worker version */

  function readWorkerVersion(worker){

    return new Promise(resolve=>{

      if(!worker){

        resolve(null);
        return;

      }

      const channel=new MessageChannel();

      let finished=false;

      const timer=setTimeout(()=>{
        finish(null);
      },2000);

      function finish(value){

        if(finished)return;

        finished=true;

        clearTimeout(timer);

        channel.port1.close();

        resolve(value);

      }

      channel.port1.onmessage=event=>{

        finish(event.data?.version||null);

      };

      try{

        worker.postMessage(
          {type:'GET_VERSION'},
          [channel.port2]
        );

      }catch(error){

        finish(null);

      }

    });

  }

  /* Monitor new worker */

  function watchWorker(worker){

    if(!worker)return;

    if(watchedWorkers.has(worker))return;

    watchedWorkers.add(worker);

    function inspect(){

      switch(worker.state){

        case 'installing':

          message(
            '最新版とオフライン教材を取得中…'
          );

          break;

        case 'installed':

          message(
            '最新版の取得完了。切り替えています…'
          );

          worker.postMessage({
            type:'SKIP_WAITING'
          });

          break;

        case 'activating':

          message('最新版へ切り替え中…');

          break;

        case 'activated':

          updateButton.disabled=false;

          break;

        case 'redundant':

          updateButton.disabled=false;

          message(
            '更新に失敗しました。再度お試しください。'
          );

          break;

      }

    }

    worker.addEventListener(
      'statechange',
      inspect
    );

    inspect();

  }

  /* Monitor registration */

  function watchRegistration(reg){

    if(registration===reg)return;

    registration=reg;

    reg.addEventListener(
      'updatefound',
      ()=>watchWorker(reg.installing)
    );

    if(reg.installing){
      watchWorker(reg.installing);
    }

    if(reg.waiting){
      watchWorker(reg.waiting);
    }

  }

  /* Display version consistency */

  async function showVersionStatus(){

    if(registration?.installing||registration?.waiting)return;

    const worker=navigator.serviceWorker.controller;

    const workerVersion=await readWorkerVersion(worker);

    if(reloading)return;

    if(registration?.installing||registration?.waiting)return;

    if(!navigator.onLine){

      message(
        `v${APP_VERSION}・オフライン`
      );

      return;

    }

    if(!workerVersion){

      message(
        `アプリ v${APP_VERSION}・更新状態未確認`
      );

      return;

    }

    if(workerVersion!==APP_VERSION){

      message(
        `アプリ v${APP_VERSION} / SW v${workerVersion}：再読み込みが必要です`
      );

      return;

    }

    message(
      `v${APP_VERSION}・オフライン対応`
    );

  }

  /* Check for new version */

  async function checkUpdate(manual=false){

    if(checking||reloading)return;

    if(!navigator.onLine){

      message(
        `v${APP_VERSION}・オフラインのため更新できません`
      );

      return;

    }

    if(
      !manual &&
      Date.now()-lastCheck<60000
    )return;

    checking=true;

    lastCheck=Date.now();

    updateButton.disabled=true;

    message('最新版を確認中…');

    try{

      const reg=await navigator.serviceWorker.register(
        './sw.js',
        {
          updateViaCache:'none'
        }
      );

      watchRegistration(reg);

      await reg.update();

      if(reg.installing){

        watchWorker(reg.installing);

        return;

      }

      if(reg.waiting){

        watchWorker(reg.waiting);

        reg.waiting.postMessage({
          type:'SKIP_WAITING'
        });

        return;

      }

      if(manual){

        reloadApplication();

        return;

      }

      await showVersionStatus();

    }catch(error){

      console.error(
        'Clinical Library update failed',
        error
      );

      message(
        '更新できませんでした。現在の教材と学習記録は保持されています。'
      );

    }finally{

      checking=false;

      if(!reloading){

        updateButton.disabled=false;

      }

    }

  }

  /* Manual update */

  updateButton.addEventListener(
    'click',
    ()=>checkUpdate(true)
  );

  /* Automatic update on returning to the app */

  document.addEventListener(
    'visibilitychange',
    ()=>{

      if(document.visibilityState==='visible'){

        checkUpdate(false);

      }

    }
  );

  window.addEventListener(
    'pageshow',
    ()=>checkUpdate(false)
  );

  window.addEventListener(
    'online',
    ()=>{

      lastCheck=0;

      checkUpdate(false);

    }
  );

  window.addEventListener(
    'offline',
    ()=>{

      message(
        `v${APP_VERSION}・オフライン`
      );

    }
  );

  /* Initial update check */

  checkUpdate(false);

})();
