/* AI-команда WIKKI.MANAGEMENT. Uses the existing task database and local runner. */
const AGENT_ROLES = new Map(WIKKI_AGENTS.map(role => [role.id, role]));
const AGENT_PRESETS = [
  {name:'WIKKI.SHARK · контент-завод', roles:['ocean-marketing','shark-partner','shark-writer','ocean-content']},
  {name:'VOLYO · контент и рост', roles:['volyo-product','volyo-content','ocean-content']},
  {name:'WIKKI.OCEAN · коммерческое предложение', roles:['ocean-marketing','ocean-international-bd','ocean-solution-architect']},
  {name:'WIKKI.OCEAN · AI-решение', roles:['ocean-solution-architect','ocean-fullstack-automation','ocean-qa-security']},
  {name:'WIKKI.STUDY · персональный план', roles:['study-methodologist','ocean-solution-architect']},
  {name:'WIKKI.SHARK · PR', roles:['shark-partner','shark-pr-partnerships']},
];
const AGENT_STATE = {task:'', brief:'', expected:'', roles:['business-partner'], fileMode:false, jobs:[], nonce:'', online:false, busy:false, error:'', filter:'', initialized:false, routeTask:''};
const AGENT_STATUS = {
  draft:'Подготовлен',queued:'В очереди',running:'Исполняется',stopping:'Останавливается',
  stopped:'Остановлен',interrupted:'Прерван',failed:'Требует внимания',ready:'Готов к приёмке',accepted:'Принят'
};
function agentName(id){return AGENT_ROLES.get(id)?.name || id}
function agentFormat(role){return role.name+' · '+role.area}
function agentTaskMeta(task){return P(task,'agent_workflow') || {}}
function agentRoleOptions(selected){
  return WIKKI_AGENTS.map(role=>`<option value="${esc(role.id)}" ${selected===role.id?'selected':''}>${esc(agentFormat(role))}</option>`).join('')
}
function agentTasks(){
  return KP('tasks').filter(task=>live(task)&&P(task,'status')!=='done').sort((a,b)=>String(P(a,'due')||'9999').localeCompare(String(P(b,'due')||'9999')));
}
function agentTaskPanel(task){
  const meta=agentTaskMeta(task);
  const job=AGENT_STATE.jobs.find(j=>j.id===meta.id);
  if(!owner())return '';
  return `<div class="agent-task-panel"><div><b>AI-команда</b><span>${meta.roles?.length?meta.roles.map(agentName).map(esc).join(' → '):'Назначить агента или цепочку'}</span>${meta.status?`<small>${esc(AGENT_STATUS[job?.status||meta.status]||meta.status)}</small>`:''}
    ${meta.result?`<details class="agent-task-result"><summary>Результат AI</summary><pre>${esc(meta.result)}</pre></details>`:''}</div><button class="btn gl sm" onclick="go('#/agents/${esc(task.id)}')">К задаче AI</button></div>`;
}
async function agentRequest(path,method='GET',payload){
  const headers={'X-Wikki-Agent-Session':AGENT_STATE.nonce};
  if(payload!==undefined)headers['Content-Type']='application/json';
  const response=await fetch('/__agents/'+path,{method,headers,cache:'no-store',body:payload===undefined?undefined:JSON.stringify(payload)});
  if(!response.ok){
    let error; try{error=await response.json()}catch{}
    throw new Error(error?.error||('HTTP '+response.status));
  }
  return response.json();
}
async function agentRefresh(){
  if(R.name!=='agents'||!owner()||AGENT_STATE.busy||AGENT_STATE.refreshing)return;
  AGENT_STATE.refreshing=true;
  try{
    if(!['127.0.0.1','localhost'].includes(location.hostname))throw new Error('Для запуска нужен локальный исполнитель');
    if(!AGENT_STATE.nonce){
      const response=await fetch('/__agents/session',{cache:'no-store'});
      if(!response.ok)throw new Error('Локальный исполнитель недоступен');
      const session=await response.json();AGENT_STATE.nonce=session.nonce;
    }
    const jobs=(await agentRequest('jobs')).filter(job=>(job.mode||'demo')===(DEMO?'demo':'live'));
    AGENT_STATE.jobs=jobs;AGENT_STATE.online=true;
    // Keep progress visible in the native task. Only the owner synchronizes linked jobs.
    if(!AGENT_STATE.syncing){
      AGENT_STATE.syncing=true;
      try{
        for(const job of jobs){
          const p=page(job.task_id), meta=p&&agentTaskMeta(p);
          if(!p||meta.id!==job.id||meta.status==='accepted'||job.status==='accepted')continue;
          if(meta.status!==job.status||meta.completed!==job.steps.length){
            await agentSaveTask(p.id,{...meta,status:job.status,completed:job.steps.length,updated_at:job.updated_at});
          }
        }
      }catch(e){agentShowError(e)}
      finally{AGENT_STATE.syncing=false}
    }
  }catch(e){AGENT_STATE.online=false;AGENT_STATE.nonce='';}
  const el=document.getElementById('agent-local-state');
  if(el)el.innerHTML=agentLocalState();
  const list=document.getElementById('agent-job-list');
  // Do not collapse open result cards during polling when content has not changed.
  if(list){
    const signature=JSON.stringify(AGENT_STATE.jobs);
    if(list.dataset.signature!==signature){
      const opened=new Set(Array.from(list.querySelectorAll('details[open]')).map(x=>x.dataset.step));
      list.innerHTML=agentJobList();
      list.dataset.signature=signature;
      for(const detail of list.querySelectorAll('details'))if(opened.has(detail.dataset.step))detail.open=true;
    }
  }
  const submit=document.getElementById('agent-start');if(submit)submit.disabled=!AGENT_STATE.online||AGENT_STATE.busy;
  AGENT_STATE.refreshing=false;
}
function agentLocalState(){
  return AGENT_STATE.online
    ?'<span class="agent-dot"></span> Локальный исполнитель подключён'
    :'Локальный исполнитель недоступен. Открой WIKKI.MANAGEMENT через локальный запуск.';
}
function agentFormRead(){
  const task=document.getElementById('agent-task');
  if(!task)return;
  AGENT_STATE.task=task.value;
  AGENT_STATE.brief=document.getElementById('agent-brief').value;
  AGENT_STATE.expected=document.getElementById('agent-expected').value;
  AGENT_STATE.fileMode=document.getElementById('agent-file-mode').checked;
  AGENT_STATE.roles=Array.from(document.querySelectorAll('.agent-role-select')).map(select=>select.value);
}
function agentChooseTask(){
  agentFormRead();
  const task=page(AGENT_STATE.task);
  const title=task?.title||'';
  // The user explicitly supplies the allowed context; avoid copying private task blocks automatically.
  if(!AGENT_STATE.brief)AGENT_STATE.brief=title;
  render();
}
function agentPreset(index){
  agentFormRead();
  AGENT_STATE.roles=[...AGENT_PRESETS[index].roles];
  render();
}
function agentAddRole(){
  agentFormRead();
  if(AGENT_STATE.roles.length<6)AGENT_STATE.roles.push('business-partner');
  render();
}
function agentRemoveRole(index){
  agentFormRead();
  if(AGENT_STATE.roles.length>1)AGENT_STATE.roles.splice(index,1);
  render();
}
function agentShowError(error){
  AGENT_STATE.error=String(error?.message||error);
  const el=document.getElementById('agent-error');if(el)el.textContent=AGENT_STATE.error;
}
async function agentSaveTask(taskId,workflow){
  const task=page(taskId);
  const T=dbKey('tasks');
  if(!task||!T||task.database_id!==T.id||!live(task)||!owner())throw new Error('Задача недоступна');
  if(DEMO){
    await DB.upd('os_pages',task.id,{props:{...task.props,agent_workflow:workflow}});
  }else{
    // Use the current server record to preserve unrelated task properties.
    const all=await api('list','os_pages');
    const fresh=all.find(p=>p.id===taskId&&p.database_id===T.id&&!p.archived&&!p.is_template);
    if(!fresh)throw new Error('Задача больше недоступна');
    const patch={props:{...fresh.props,agent_workflow:workflow}};
    const updated=await api('update','os_pages',patch,taskId);
    if(updated?.props?.agent_workflow?.id!==workflow.id)throw new Error('Не удалось подтвердить сохранение задачи');
    Object.assign(task,updated);
    sched();
  }
}
async function agentAttach(input){
  agentFormRead();
  const files=Array.from(input.files||[]);
  if(files.length>3){agentShowError('Можно добавить до трёх текстовых файлов за раз.');return}
  try{
    const chunks=[];
    for(const file of files){
      if(file.size>48000)throw new Error('Файл «'+file.name+'» превышает 48 КБ');
      if(!/\.(md|txt|csv|json|html|js|ts|py|sql|css|yml|yaml)$/i.test(file.name))throw new Error('Выбери текстовый файл');
      chunks.push('\n\nФайл: '+file.name+'\n'+await file.text());
    }
    const combined=AGENT_STATE.brief+chunks.join('');
    if(combined.length>24000)throw new Error('Сократи бриф до 24 000 символов');
    AGENT_STATE.brief=combined;render();
  }catch(e){agentShowError(e)}
}
function agentDownload(id){
  const job=AGENT_STATE.jobs.find(j=>j.id===id);if(!job)return;
  const text='# '+job.title+'\n\n'+job.steps.map(step=>'## '+agentName(step.role_id)+'\n\n'+step.result).join('\n\n');
  const url=URL.createObjectURL(new Blob([text],{type:'text/markdown;charset=utf-8'}));
  const link=document.createElement('a');link.href=url;link.download='WIKKI-'+job.id.slice(0,8)+'.md';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
async function agentDownloadArtifact(id,index){
  const job=AGENT_STATE.jobs.find(j=>j.id===id);
  const artifact=job?.artifacts?.[index];
  if(!artifact)return;
  try{
    const response=await fetch('/__agents/jobs/'+id+'/artifact?name='+encodeURIComponent(artifact.name),
      {headers:{'X-Wikki-Agent-Session':AGENT_STATE.nonce},cache:'no-store'});
    if(!response.ok){const data=await response.json();throw new Error(data.error||'Файл недоступен')}
    const url=URL.createObjectURL(await response.blob());
    const link=document.createElement('a');link.href=url;link.download=artifact.name.split('/').pop();link.click();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
  }catch(e){agentShowError(e)}
}
async function agentStart(){
  agentFormRead();AGENT_STATE.error='';
  if(AGENT_STATE.busy)return;
  if(!AGENT_STATE.online||!owner()){agentShowError('Запусти локальный исполнитель.');return}
  const task=page(AGENT_STATE.task);
  if(!task||!agentTasks().some(p=>p.id===task.id)){agentShowError('Выбери открытую задачу.');return}
  if(!AGENT_STATE.brief.trim()||!AGENT_STATE.expected.trim()){agentShowError('Заполни бриф и ожидаемый результат.');return}
  if(!confirm(AGENT_STATE.fileMode?'Запустить агентов с разрешением создавать файлы только в отдельной папке задания? Запуск использует лимит Codex.':'Передать указанный бриф выбранным агентам Codex? Запуск использует доступные лимиты модели.'))return;
  AGENT_STATE.busy=true;
  const btn=document.getElementById('agent-start');if(btn)btn.disabled=true;
  let job;
  try{
    const id=crypto.randomUUID();
    job=await agentRequest('jobs','POST',{id,task_id:task.id,title:titleOf(task),brief:AGENT_STATE.brief,expected:AGENT_STATE.expected,roles:AGENT_STATE.roles,mode:DEMO?'demo':'live',file_mode:AGENT_STATE.fileMode});
    await agentSaveTask(task.id,{id:job.id,roles:job.roles,file_mode:job.file_mode,status:'queued',updated_at:job.updated_at});
    // A job is started only after it has a link in the existing task.
    await agentRequest('jobs/'+job.id+'/start','POST',{});
    AGENT_STATE.brief='';AGENT_STATE.expected='';
    UI.toast('Задача передана цепочке');
  }catch(e){
    agentShowError(e);
    // Cancel a prepared job if linking it to the task failed.
    if(job){try{await agentRequest('jobs/'+job.id+'/stop','POST',{})}catch{}}
  }finally{AGENT_STATE.busy=false;await agentRefresh()}
}
async function agentControl(id,action){
  if(AGENT_STATE.busy||!owner())return;
  AGENT_STATE.busy=true;
  try{
    const job=AGENT_STATE.jobs.find(j=>j.id===id);
    if(!job)throw new Error('Запуск не найден');
    if(action==='accept'){
      const task=page(job.task_id);if(!task)throw new Error('Открой задачу, к которой относится результат');
      if(!confirm('Сохранить итог этой цепочки в карточку задачи?'))return;
      const final=job.steps[job.steps.length-1]?.result || '';
      // Keep native task status under the owner's control. Preserve the final result and handoff.
      await agentSaveTask(task.id,{id:job.id,roles:job.roles,file_mode:job.file_mode,status:'accepted',updated_at:job.updated_at,
        result:final,artifacts:(job.artifacts||[]).map(a=>a.name),steps:job.steps.map(s=>({role_id:s.role_id,completed_at:s.completed_at}))});
      await agentRequest('jobs/'+id+'/accept','POST',{});
      UI.toast('Результат сохранён в задаче');
    }else if(action==='start'){
      const task=page(job.task_id);if(!task||agentTaskMeta(task).id!==id)throw new Error('Запуск не связан с текущей задачей');
      await agentSaveTask(task.id,{...agentTaskMeta(task),status:'queued'});
      await agentRequest('jobs/'+id+'/start','POST',{});
    }else{
      await agentRequest('jobs/'+id+'/stop','POST',{});
      const task=page(job.task_id);
      if(task&&agentTaskMeta(task).id===id)await agentSaveTask(task.id,{...agentTaskMeta(task),status:'stopped'});
    }
  }catch(e){agentShowError(e)}finally{AGENT_STATE.busy=false;await agentRefresh()}
}
function agentJobList(){
  if(!AGENT_STATE.jobs.length)return '<p class="agent-empty">Пока нет запусков. Выбери задачу и исполнителей.</p>';
  return AGENT_STATE.jobs.map(job=>{
    const current=job.current_role?agentName(job.current_role):'';
    const actions=job.status==='ready'? `<button class="btn pri sm" onclick="agentControl('${esc(job.id)}','accept')">Принять в задачу</button><button class="btn gl sm" onclick="agentControl('${esc(job.id)}','stop')">Закрыть запуск</button>`:
      ['running','queued','draft'].includes(job.status)?`<button class="btn gl sm" onclick="agentControl('${esc(job.id)}','stop')">Остановить</button>`:
      ['failed','interrupted','stopped'].includes(job.status)?`<button class="btn gl sm" onclick="agentControl('${esc(job.id)}','start')">Продолжить</button>`:'';
    return `<article class="agent-job"><div class="agent-job-head"><div><b>${esc(job.title)}</b><p>${esc(job.roles.map(agentName).join(' → '))}</p></div><span class="agent-badge">${esc(AGENT_STATUS[job.status]||job.status)}</span></div>
      ${job.status==='running'&&current?`<small>Сейчас: ${esc(current)}</small>`:''}
      ${job.error?`<p class="agent-error">${esc(job.error)}</p>`:''}
      <div class="agent-progress"><span style="width:${100*job.steps.length/job.roles.length}%"></span></div><small>${job.steps.length} из ${job.roles.length} этапов</small>
      ${job.steps.map((step,index)=>`<details data-step="${esc(job.id)}-${index}"><summary>${index+1}. ${esc(agentName(step.role_id))}</summary><pre>${esc(step.result)}</pre></details>`).join('')}
      ${job.artifacts?.length?`<div class="agent-artifacts"><b>Файлы задания</b>${job.artifacts.map((a,i)=>`<button class="btn gl sm" onclick="agentDownloadArtifact('${esc(job.id)}',${i})" ${['queued','running','stopping'].includes(job.status)?'disabled':''}>${esc(a.name)} · ${Math.ceil(a.bytes/1024)} КБ</button>`).join('')}</div>`:''}
      <div class="agent-actions">${actions}${job.steps.length?`<button class="btn gl sm" onclick="agentDownload('${esc(job.id)}')">Скачать отчёт</button>`:''}</div></article>`;
  }).join('');
}
function vAgents(){
  if(!owner())return '<div class="empty">Управление AI-командой доступно владельцу.</div>';
  if(R.id&&AGENT_STATE.routeTask!==R.id){
    AGENT_STATE.routeTask=R.id;AGENT_STATE.task=R.id;AGENT_STATE.brief='';AGENT_STATE.expected='';
  }
  const tasks=agentTasks();
  const filter=AGENT_STATE.filter.toLowerCase();
  const roles=WIKKI_AGENTS.filter(role=>[role.name,role.area,role.mission].join(' ').toLowerCase().includes(filter));
  setTimeout(agentRefresh,0);
  return `<div class="agent-view">
    <div class="agent-heading"><h1>AI-команда</h1><p>21 роль · единая очередь задач · передача результата между агентами</p><div id="agent-local-state" class="agent-local">${agentLocalState()}</div></div>
    <div class="agent-layout">
    <section class="agent-section"><h2>Поручение</h2><p>Выбери существующую задачу, укажи контекст, результат и последовательность агентов. Результат каждого шага подаётся следующему.</p>
    <label>Задача<select id="agent-task" onchange="agentChooseTask()"><option value="">Выбрать задачу</option>${tasks.map(task=>`<option value="${esc(task.id)}" ${task.id===AGENT_STATE.task?'selected':''}>${esc(titleOf(task))}</option>`).join('')}</select></label>
    <button class="btn gl sm" onclick="UI.quickTask()">Новая задача</button>
    <label>Бриф<textarea id="agent-brief" rows="5" oninput="agentFormRead()" placeholder="Цель, разрешённые исходные данные, ограничения">${esc(AGENT_STATE.brief)}</textarea></label>
    <label class="agent-attach">Добавить текстовые материалы<input type="file" multiple accept=".md,.txt,.csv,.json,.html,.js,.ts,.py,.sql,.css,.yml,.yaml" onchange="agentAttach(this)"></label>
    <label>Ожидаемый результат<textarea id="agent-expected" rows="3" oninput="agentFormRead()" placeholder="Что именно считаем готовым результатом?">${esc(AGENT_STATE.expected)}</textarea></label>
    <div class="agent-presets">${AGENT_PRESETS.map((preset,i)=>`<button class="btn gl sm" onclick="agentPreset(${i})">${esc(preset.name)}</button>`).join('')}</div>
    <h3>Последовательность</h3>
    ${AGENT_STATE.roles.map((id,i)=>`<div class="agent-step"><span>${i+1}</span><select class="agent-role-select" onchange="agentFormRead()">${agentRoleOptions(id)}</select><button class="btn ghost sm" aria-label="Убрать этап ${i+1}" onclick="agentRemoveRole(${i})">×</button></div>`).join('')}
    <button class="btn gl sm" onclick="agentAddRole()">+ Следующий агент</button>
    <label class="agent-file-mode"><input id="agent-file-mode" type="checkbox" ${AGENT_STATE.fileMode?'checked':''} onchange="agentFormRead()"> Создавать файлы в отдельной папке задания</label>
    <p class="agent-note">В режиме файлов агенты создают и передают материалы в изолированной папке. Изменения действующих проектов и внешние действия требуют отдельного поручения.</p>
    <p id="agent-error" class="agent-error" role="alert">${esc(AGENT_STATE.error)}</p>
    <button id="agent-start" class="btn pri" onclick="agentStart()" ${!AGENT_STATE.online||AGENT_STATE.busy?'disabled':''}>Запустить цепочку</button>
    </section>
    <section class="agent-section"><h2>Запуски и результаты</h2><div id="agent-job-list">${agentJobList()}</div></section>
    </div>
    <section class="agent-section agent-roster"><h2>Роли</h2><input placeholder="Найти агента" aria-label="Поиск агента" value="${esc(AGENT_STATE.filter)}" oninput="agentFilter(this.value)"><div id="agent-roster" class="agent-roster-grid">${agentRoleCards(roles)}</div></section></div>`;
}
function agentRoleCards(roles){
  return roles.map(role=>`<article><small>${esc(role.area)}</small><b>${esc(role.name)}</b><p>${esc(role.mission)}</p><span>${esc(role.result)}</span></article>`).join('');
}
function agentFilter(value){
  AGENT_STATE.filter=value;
  const q=value.trim().toLowerCase();
  const el=document.getElementById('agent-roster');if(el)el.innerHTML=agentRoleCards(WIKKI_AGENTS.filter(role=>[role.name,role.area,role.mission].join(' ').toLowerCase().includes(q)));
}
setInterval(()=>{if(typeof R!=='undefined'&&R.name==='agents')agentRefresh()},3500);

function agentLocalLogin(){
  if(!['127.0.0.1','localhost'].includes(location.hostname))return '';
  return `<form class="agent-login" onsubmit="agentLogin(event)">
    <label>Личная ссылка WIKKI.MANAGEMENT<input id="agent-login-link" type="password" autocomplete="off" placeholder="Вставь свою ссылку доступа" required></label>
    <p id="agent-login-error" role="alert"></p>
    <button class="btn pri" type="submit">Войти в рабочую систему</button>
    <a class="btn gl" href="?demo#/agents">Посмотреть демо</a>
  </form>`;
}
function agentLogin(event){
  event.preventDefault();
  const field=document.getElementById('agent-login-link');
  const error=document.getElementById('agent-login-error');
  const value=field.value.trim();
  const found=value.match(/(?:#|[?&])k=([\w-]+)/);
  if(!found){error.textContent='Нужна твоя личная ссылка доступа с ключом.';return}
  try{
    localStorage.setItem('wos-key',found[1]);
    field.value='';
    location.hash='#/agents';
    location.reload();
  }catch{error.textContent='Не удалось сохранить вход на этом устройстве.'}
}
