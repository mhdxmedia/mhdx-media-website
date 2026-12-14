const loginScreen = document.querySelector('#login-screen');
const dashboard = document.querySelector('#dashboard');
const loginForm = document.querySelector('#login-form');
const loginError = document.querySelector('#login-error');
const table = document.querySelector('#article-table');
const tableEmpty = document.querySelector('#table-empty');
const dialog = document.querySelector('#editor-dialog');
const articleForm = document.querySelector('#article-form');
const saveError = document.querySelector('#save-error');
const coverInput = document.querySelector('#cover-file');
const coverPreview = document.querySelector('#cover-preview');
const toast = document.querySelector('#toast');
let articles = [];
let currentUser = null;

const esc = (value='') => String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'})[c]);
const slugify = value => value.toLowerCase().trim().replace(/[^a-z0-9\s-]/g,'').replace(/\s+/g,'-').replace(/-+/g,'-').replace(/^-|-$/g,'');
const formField = name => articleForm.elements.namedItem(name);

function showToast(message){toast.textContent=message;toast.classList.add('show');setTimeout(()=>toast.classList.remove('show'),2600);}
async function api(url,options={}){const response=await fetch(url,{credentials:'same-origin',headers:{...(options.body instanceof FormData?{}:{'Content-Type':'application/json'}),...(options.headers||{})},...options});if(response.status===401){showLogin();throw new Error('Session expired. Sign in again.');}const data=await response.json().catch(()=>({}));if(!response.ok)throw new Error(data.error||'Something went wrong.');return data;}
function showLogin(){loginScreen.hidden=false;dashboard.hidden=true;currentUser=null;}
function showDashboard(user){currentUser=user;loginScreen.hidden=true;dashboard.hidden=false;loadArticles();}

loginForm.addEventListener('submit',async event=>{event.preventDefault();loginError.textContent='';const button=loginForm.querySelector('button');button.disabled=true;try{const data=await api('/api/auth/login',{method:'POST',body:JSON.stringify(Object.fromEntries(new FormData(loginForm)))});showDashboard(data.user);}catch(error){loginError.textContent=error.message;}finally{button.disabled=false;}});
document.querySelector('#logout').addEventListener('click',async()=>{try{await api('/api/auth/logout',{method:'POST',body:'{}'});}finally{showLogin();}});

async function checkSession(){try{const data=await api('/api/auth/session');showDashboard(data.user);}catch{showLogin();}}

async function loadArticles(){try{const data=await api('/api/admin/articles');articles=data.articles||[];render();}catch(error){showToast(error.message);}}

function render(){const query=document.querySelector('#admin-search').value.toLowerCase();const status=document.querySelector('#status-filter').value;const filtered=articles.filter(article=>(status==='all'||article.status===status)&&`${article.title_en} ${article.title_ar||''}`.toLowerCase().includes(query));tableEmpty.hidden=filtered.length>0;table.innerHTML=filtered.map(article=>`<tr><td><div class="article-name"><strong>${esc(article.title_en)}</strong><small>/${esc(article.slug)}</small></div></td><td>${esc(article.category||'INSIGHTS')}</td><td><span class="status ${esc(article.status)}">${esc(article.status.toUpperCase())}</span></td><td>${new Intl.DateTimeFormat('en-GB',{day:'2-digit',month:'short',year:'numeric'}).format(new Date(article.updated_at))}</td><td><div class="row-actions"><button data-edit="${esc(article.id)}">EDIT</button>${article.status==='published'?`<a href="/articles/${encodeURIComponent(article.slug)}" target="_blank">VIEW</a>`:''}<button class="danger" data-delete="${esc(article.id)}">DELETE</button></div></td></tr>`).join('');document.querySelector('#stat-total').textContent=articles.length;document.querySelector('#stat-published').textContent=articles.filter(a=>a.status==='published').length;document.querySelector('#stat-drafts').textContent=articles.filter(a=>a.status==='draft').length;document.querySelector('#stat-featured').textContent=articles.filter(a=>a.featured).length;table.querySelectorAll('[data-edit]').forEach(button=>button.addEventListener('click',()=>openEditor(articles.find(a=>a.id===button.dataset.edit))));table.querySelectorAll('[data-delete]').forEach(button=>button.addEventListener('click',()=>deleteArticle(button.dataset.delete)));}

document.querySelector('#admin-search').addEventListener('input',render);document.querySelector('#status-filter').addEventListener('change',render);
document.querySelector('#new-article').addEventListener('click',()=>openEditor());document.querySelector('#close-editor').addEventListener('click',()=>dialog.close());

function setCover(url=''){formField('cover_url').value=url;coverPreview.innerHTML=url?`<img src="${esc(url)}" alt="Cover preview">`:'<span>NO IMAGE YET</span>';}
function openEditor(article=null){articleForm.reset();saveError.textContent='';formField('id').value=article?.id||'';formField('title_en').value=article?.title_en||'';formField('title_ar').value=article?.title_ar||'';formField('slug').value=article?.slug||'';formField('category').value=article?.category||'INSIGHTS';formField('excerpt_en').value=article?.excerpt_en||'';formField('excerpt_ar').value=article?.excerpt_ar||'';formField('content_en').value=article?.content_en||'';formField('content_ar').value=article?.content_ar||'';formField('author').value=article?.author||'MHDX Media';formField('status').value=article?.status||'draft';formField('featured').checked=Boolean(article?.featured);setCover(article?.cover_url||'');document.querySelector('#editor-kicker').textContent=article?'EDIT ARTICLE':'NEW ARTICLE';document.querySelector('#editor-heading').innerHTML=article?'MAKE IT<br>SHARPER.':'CREATE SOMETHING<br>WORTH READING.';const preview=document.querySelector('#preview-link');preview.hidden=!article||article.status!=='published';preview.href=article?`/articles/${encodeURIComponent(article.slug)}`:'#';switchEditorLanguage('en');dialog.showModal();}

formField('title_en').addEventListener('input',()=>{if(!formField('id').value||!formField('slug').dataset.touched)formField('slug').value=slugify(formField('title_en').value);});formField('slug').addEventListener('input',()=>{formField('slug').dataset.touched='true';});
document.querySelectorAll('[data-editor-lang]').forEach(button=>button.addEventListener('click',()=>switchEditorLanguage(button.dataset.editorLang)));
function switchEditorLanguage(lang){document.querySelectorAll('[data-editor-lang]').forEach(button=>button.classList.toggle('active',button.dataset.editorLang===lang));document.querySelectorAll('[data-content-lang]').forEach(field=>field.hidden=field.dataset.contentLang!==lang);}

document.querySelector('#upload-cover').addEventListener('click',()=>coverInput.click());coverInput.addEventListener('change',async()=>{const file=coverInput.files[0];if(!file)return;if(file.size>8*1024*1024){saveError.textContent='Image must be smaller than 8 MB.';return;}const data=new FormData();data.append('file',file);const button=document.querySelector('#upload-cover');button.disabled=true;button.textContent='UPLOADING...';try{const result=await api('/api/admin/upload',{method:'POST',body:data});setCover(result.url);showToast('Image uploaded.');}catch(error){saveError.textContent=error.message;}finally{button.disabled=false;button.textContent='UPLOAD IMAGE';}});

articleForm.addEventListener('submit',async event=>{event.preventDefault();saveError.textContent='';const values=Object.fromEntries(new FormData(articleForm));values.featured=formField('featured').checked;const id=values.id;delete values.id;try{await api(id?`/api/admin/articles/${encodeURIComponent(id)}`:'/api/admin/articles',{method:id?'PUT':'POST',body:JSON.stringify(values)});dialog.close();showToast(id?'Article updated.':'Article created.');await loadArticles();}catch(error){saveError.textContent=error.message;}});

async function deleteArticle(id){const article=articles.find(item=>item.id===id);if(!article||!confirm(`Delete “${article.title_en}”? This cannot be undone.`))return;try{await api(`/api/admin/articles/${encodeURIComponent(id)}`,{method:'DELETE',body:'{}'});showToast('Article deleted.');await loadArticles();}catch(error){showToast(error.message);}}

checkSession();
