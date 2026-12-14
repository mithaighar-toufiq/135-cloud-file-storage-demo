
"use strict";
var $=function(id){return document.getElementById(id)};
var KEY="tousi135",QUOTA=4*1024*1024,MAXFILE=1.5*1024*1024;
var state={folders:["Documents","Images","Projects"],files:[],current:"All Files"};
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function fmtSize(b){if(b<1024)return b+" B";if(b<1048576)return(b/1024).toFixed(1)+" KB";return(b/1048576).toFixed(2)+" MB"}
function usedBytes(files){return files.reduce(function(s,f){return s+f.size},0)}
function validateUpload(name,size,files){if(!name||!name.trim())return"File has no name.";
 if(size===0)return"“"+name+"” is empty (0 bytes).";
 if(size>MAXFILE)return"“"+name+"” is "+fmtSize(size)+" — over the 1.5 MB demo limit per file.";
 if(usedBytes(files)+size>QUOTA)return"Not enough demo quota left for “"+name+"” ("+fmtSize(size)+"). Delete something first.";
 if(files.some(function(f){return f.name.toLowerCase()===name.toLowerCase()}))return"A file named “"+name+"” already exists. Rename it first.";
 return null}
function extIcon(name){var e=(name.split(".").pop()||"").toUpperCase().slice(0,4);return e||"FILE"}
function save(){try{localStorage.setItem(KEY,JSON.stringify(state));return true}catch(e){
 msg("Browser storage is full — file was not saved. Delete some files.","bad");return false}}
function load(){try{var d=JSON.parse(localStorage.getItem(KEY)||"null");
 if(d&&Array.isArray(d.files)&&Array.isArray(d.folders)){state=d;if(!state.current)state.current="All Files"}}catch(e){}}
function msg(t,cls){var m=$("msg");m.textContent=t;m.className="msg "+(cls||"")}
function visibleFiles(){var q=$("q").value.trim().toLowerCase(),mode=$("sort").value;
 var list=state.files.filter(function(f){return(state.current==="All Files"||f.folder===state.current)
  &&(!q||f.name.toLowerCase().indexOf(q)>=0)});
 if(mode==="name")list.sort(function(a,b){return a.name<b.name?-1:1});
 else if(mode==="size")list.sort(function(a,b){return b.size-a.size});
 else list.sort(function(a,b){return b.ts-a.ts});return list}
function render(){var names=["All Files"].concat(state.folders);
 $("folderList").innerHTML=names.map(function(n){var c=n==="All Files"?state.files.length
   :state.files.filter(function(f){return f.folder===n}).length;
  return '<button class="folder'+(state.current===n?" on":"")+'" data-folder="'+esc(n)+'">'+esc(n)+"<span>"+c+"</span></button>"}).join("");
 var used=usedBytes(state.files),pct=Math.min(100,Math.round(used/QUOTA*100));
 $("meterFill").style.width=pct+"%";$("meterFill").className=pct>85?"hot":"";
 $("quotaTxt").textContent=fmtSize(used)+" of 4 MB used ("+pct+"%) — local demo quota";
 var list=visibleFiles();
 if(!list.length){$("listWrap").innerHTML='<div class="empty">'+(state.files.length
   ?"No files match here. Try another folder or clear the search."
   :"No files yet. Upload a small file or add the sample note to try it out.")+"</div>";return}
 $("listWrap").innerHTML="<table><tr><th>Name</th><th>Folder</th><th>Size</th><th>Added</th><th>Actions</th></tr>"
 +list.map(function(f){return "<tr><td><span class=\"icon\">"+esc(extIcon(f.name))+"</span>"+esc(f.name)+"</td><td>"+esc(f.folder)
  +"</td><td>"+fmtSize(f.size)+"</td><td>"+new Date(f.ts).toLocaleDateString()+"</td>"
  +'<td><button class="ghost small" data-act="dl" data-id="'+f.id+'">Download</button> '
  +'<button class="ghost small" data-act="ren" data-id="'+f.id+'">Rename</button> '
  +'<button class="ghost small" data-act="del" data-id="'+f.id+'">Delete</button></td></tr>'}).join("")+"</table>"}
function addFileRecord(name,size,type,dataUrl,folder){var err=validateUpload(name,size,state.files);
 if(err){msg(err,"bad");return false}
 state.files.push({id:Date.now()+Math.random().toString(36).slice(2,7),name:name,size:size,type:type||"",
  data:dataUrl,folder:folder||(state.current==="All Files"?"Documents":state.current),ts:Date.now()});
 if(!save()){state.files.pop();return false}
 msg("Saved “"+name+"” locally ("+fmtSize(size)+").","good");render();return true}
function handleFiles(fileList){var files=Array.prototype.slice.call(fileList||[]);
 if(!files.length){msg("No file selected.","bad");return}
 files.forEach(function(file){var err=validateUpload(file.name,file.size,state.files);
  if(err){msg(err,"bad");return}
  var rd=new FileReader();
  rd.onload=function(){addFileRecord(file.name,file.size,file.type,rd.result)};
  rd.onerror=function(){msg("Could not read “"+file.name+"”.","bad")};
  rd.readAsDataURL(file)})}
$("uploadBtn").addEventListener("click",function(){$("fileInput").click()});
$("fileInput").addEventListener("change",function(){handleFiles(this.files);this.value=""});
var drop=$("drop");
["dragover","dragenter"].forEach(function(t){drop.addEventListener(t,function(e){e.preventDefault();drop.classList.add("over")})});
["dragleave","drop"].forEach(function(t){drop.addEventListener(t,function(e){e.preventDefault();drop.classList.remove("over")})});
drop.addEventListener("drop",function(e){handleFiles(e.dataTransfer&&e.dataTransfer.files)});
$("sampleBtn").addEventListener("click",function(){var n="welcome-note.txt",i=1;
 while(state.files.some(function(f){return f.name===n})){i++;n="welcome-note-"+i+".txt"}
 var text="Welcome to Nimbus Drive (local demo).\nThis file lives only in your browser.\nBuilt by MITHAIGHAR TOUFIQ\n";
 addFileRecord(n,text.length,"text/plain","data:text/plain;charset=utf-8,"+encodeURIComponent(text))});
$("addFolderBtn").addEventListener("click",function(){var n=$("newFolder").value.trim();
 if(n.length<2){msg("Folder name needs at least 2 characters.","bad");return}
 if(n==="All Files"||state.folders.some(function(f){return f.toLowerCase()===n.toLowerCase()})){
  msg("A folder named “"+n+"” already exists.","bad");return}
 state.folders.push(n);state.current=n;$("newFolder").value="";save();render();msg("Folder “"+n+"” created.","good")});
$("folderList").addEventListener("click",function(ev){var b=ev.target&&ev.target.closest?ev.target.closest("[data-folder]"):null;
 if(b){state.current=b.getAttribute("data-folder");save();render()}});
$("q").addEventListener("input",render);$("sort").addEventListener("change",render);
$("listWrap").addEventListener("click",function(ev){var b=ev.target&&ev.target.closest?ev.target.closest("[data-act]"):null;
 if(!b)return;var f=state.files.filter(function(x){return x.id===b.getAttribute("data-id")})[0];if(!f)return;
 var act=b.getAttribute("data-act");
 if(act==="dl"){var a=document.createElement("a");a.href=f.data;a.download=f.name;a.click();msg("Downloading your local copy of “"+f.name+"”.","good")}
 else if(act==="del"){if(confirm("Delete “"+f.name+"” from this browser?")){state.files=state.files.filter(function(x){return x.id!==f.id});
  save();render();msg("Deleted “"+f.name+"”.","good")}}
 else if(act==="ren"){var n=prompt("New name for this file:",f.name);if(n===null)return;n=n.trim();
  if(!n){msg("Name cannot be empty.","bad");return}
  if(state.files.some(function(x){return x.id!==f.id&&x.name.toLowerCase()===n.toLowerCase()})){
   msg("Another file already uses that name.","bad");return}
  f.name=n;save();render();msg("Renamed to “"+n+"”.","good")}});
load();render();
window.APP={validateUpload:validateUpload,fmtSize:fmtSize,usedBytes:usedBytes,extIcon:extIcon,
 getState:function(){return state},QUOTA:QUOTA};
