
let contacts = [];
let editIndex = null;


(function(){
    const s = localStorage.getItem("contacts");
    if(s) contacts = JSON.parse(s);
    render();
    updateStats();
})();


function openAddModal(){
    resetModal();
    new bootstrap.Modal(document.getElementById("contactModal")).show();
}


function addContact(){
    if(!vName(true)|!vPhone(true)|!vEmail(true)) return;

    contacts.push({
        id: Date.now(),
        name:      g("nameInput").value.trim(),
        phone:     g("phoneInput").value.trim(),
        email:     g("emailInput").value.trim(),
        address:   g("addressInput").value.trim(),
        group:     g("groupInput").value,
        notes:     g("notesInput").value.trim(),
        favorite:  g("favoriteInput").checked,
        emergency: g("emergencyInput").checked
    });

    save(); render(); updateStats();
    bootstrap.Modal.getInstance(g("contactModal")).hide();

    Swal.fire({
        icon:"success",
        title:"Added!",
        text:"Contact has been added successfully.",
        showConfirmButton:false,
        timer:2000,
        timerProgressBar:true
    });
}


function deleteContact(idx){
    const name = contacts[idx].name;
    Swal.fire({
        icon:"warning",
        title:"Delete Contact?",
        text:`Are you sure you want to delete ${name}? This action cannot be undone.`,
        showCancelButton:true,
        confirmButtonText:"Yes, delete it!",
        cancelButtonText:"Cancel",
        confirmButtonColor:"#EF4444",
        cancelButtonColor:"#6B7280"
    }).then(r=>{
        if(r.isConfirmed){
            contacts.splice(idx,1);
            save(); render(); updateStats();
            Swal.fire({
                icon:"success",
                title:"Deleted!",
                text:"Contact has been deleted.",
                showConfirmButton:false,
                timer:1800,
                timerProgressBar:true
            });
        }
    });
}


function setUpdate(idx){
    editIndex = idx;
    const c = contacts[idx];
    g("nameInput").value     = c.name;
    g("phoneInput").value    = c.phone;
    g("emailInput").value    = c.email;
    g("addressInput").value  = c.address||"";
    g("groupInput").value    = c.group||"";
    g("notesInput").value    = c.notes||"";
    g("favoriteInput").checked  = c.favorite;
    g("emergencyInput").checked = c.emergency;
    clearValidation();
    g("modalTitle").textContent = "Edit Contact";
    g("saveBtn").classList.add("d-none");
    g("updateBtn").classList.remove("d-none");
    new bootstrap.Modal(g("contactModal")).show();
}

function updateContact(){
    if(!vName(true)|!vPhone(true)|!vEmail(true)) return;
    const c = contacts[editIndex];
    c.name      = g("nameInput").value.trim();
    c.phone     = g("phoneInput").value.trim();
    c.email     = g("emailInput").value.trim();
    c.address   = g("addressInput").value.trim();
    c.group     = g("groupInput").value;
    c.notes     = g("notesInput").value.trim();
    c.favorite  = g("favoriteInput").checked;
    c.emergency = g("emergencyInput").checked;
    save(); render(); updateStats();
    bootstrap.Modal.getInstance(g("contactModal")).hide();
    Swal.fire({
        icon:"success",title:"Updated!",
        showConfirmButton:false,timer:1600,timerProgressBar:true
    });
    resetModal();
}


function toggleFav(idx){ contacts[idx].favorite=!contacts[idx].favorite; save();render();updateStats();}
function toggleEmer(idx){ contacts[idx].emergency=!contacts[idx].emergency; save();render();updateStats();}


function searchContact(t){
    t = t.toLowerCase();
    render(contacts.filter(c=>
        c.name.toLowerCase().includes(t)||
        c.phone.includes(t)||
        c.email.toLowerCase().includes(t)
    ));
}


function render(list=contacts){
    const box = g("contactsContainer");

    if(!list.length){
        box.innerHTML=`
        <div class="col-12">
          <div class="empty-state">
            <i class="fa-solid fa-address-book"></i>
            <h4>No Contacts Found</h4>
            <p>Click "+ Add Contact" to get started</p>
          </div>
        </div>`;
        return;
    }

    box.innerHTML = list.map(c=>{
        const idx = contacts.findIndex(x=>x.id===c.id);
        return `
        <div class="col-md-6 col-12">
          <div class="contact-card">

            <!-- Top row: avatar + name/phone -->
            <div class="card-top">
              <div class="av-wrap">
                <div class="av-box">${c.name.charAt(0).toUpperCase()}</div>
                ${c.favorite  ?`<div class="av-badge star"><i class="fa-solid fa-star" style="color: #ffffff;"></i></div>`:""}
                ${c.emergency ?`<div class="av-badge heart"><i class="fa-solid fa-heart-pulse" style="font-size:9px;"></i></div>`:""}
              </div>
              <div>
                <h5 class="card-name">${c.name}</h5>
                <div class="card-phone-row">
                  <span class="phone-pill"><i class="bi bi-telephone-fill"></i></span>
                  <span class="card-phone">${c.phone}</span>
                </div>
              </div>
            </div>

            <!-- Info rows -->
            <div class="card-info">
              <div class="info-row">
                <span class="info-icon purple"><i class="bi bi-envelope-fill"></i></span>
                <span>${c.email||"—"}</span>
              </div>
              <div class="info-row">
                <span class="info-icon green"><i class="bi bi-geo-alt-fill"></i></span>
                <span>${c.address||"No Address"}</span>
              </div>

              <!-- Tags -->
              <div class="tags-row">
                ${c.group    ?`<span class="tag group">${c.group}</span>`:""}
                ${c.favorite ?`<span class="tag fav"><i class="fa-solid fa-star" style="color: #ffbb00;"></i> Favorite</span>`:""}
                ${c.emergency?`<span class="tag emer"><i class="fa-solid fa-heart-pulse" style="color: #ff1f57;"></i> Emergency</span>`:""}
              </div>
            </div>

            <hr class="card-divider">

            <!-- Footer -->
            <div class="card-footer">
              <div class="d-flex gap-2">
                <a href="tel:${c.phone}"   class="act-btn act-call" ><i class="bi bi-telephone-fill"></i></a>
                <a href="mailto:${c.email}" class="act-btn act-email"><i class="bi bi-envelope-fill"></i></a>
              </div>
              <div class="d-flex gap-2">
                <button class="act-btn act-star  ${c.favorite  ?'on':''}" onclick="toggleFav(${idx})"  title="Favorite">
                  <i class="bi bi-star${c.favorite?'-fill':''}" style="color: #FFB900;"></i>
                </button>
                <button class="act-btn act-heart ${c.emergency ?'on':''}" onclick="toggleEmer(${idx})" title="Emergency">
                  <i class="bi bi-heart-pulse${c.emergency?'-fill':''}" style="color: #FF2056;"></i>
                </button>
                <button class="act-btn act-edit" onclick="setUpdate(${idx})" title="Edit">
                  <i class="bi bi-pencil-fill"></i>
                </button>
                <button class="act-btn act-del"  onclick="deleteContact(${idx})" title="Delete">
                  <i class="bi bi-trash-fill"></i>
                </button>
              </div>
            </div>

          </div>
        </div>`;
    }).join("");
}


function updateStats(){
    const favs  = contacts.filter(c=>c.favorite);
    const emers = contacts.filter(c=>c.emergency);

    g("totalContacts").textContent    = contacts.length;
    g("favoriteContacts").textContent = favs.length;
    g("emergencyContacts").textContent= emers.length;

    const s = g("contactsSummary");
    if(s) s.textContent=`Manage and organize your ${contacts.length} contact${contacts.length!==1?"s":""}`;

    panel("favoritesPanel", favs,  "fav",  "No favorites yet");
    panel("emergencyPanel",  emers, "emer", "No emergency contacts");
}

function panel(id, list, cls, empty){
    const el=g(id); if(!el) return;
    el.innerHTML = list.length
        ? list.map(c=>`
          <div class="panel-item">
            <div class="panel-av">${c.name.charAt(0).toUpperCase()}</div>
            <div>
              <p class="panel-name">${c.name}</p>
              <p class="panel-phone">${c.phone}</p>
            </div>
            <a href="tel:${c.phone}" class="panel-call ${cls}"><i class="bi bi-telephone-fill"></i></a>
          </div>`).join("")
        : `<div class="panel-empty">${empty}</div>`;
}

/* ════════════════════════════
   VALIDATION
════════════════════════════ */
function vName(alert=false){
    const v=g("nameInput").value.trim(), rx=/^[A-Za-z ]{3,30}$/;
    if(!v)          return setV("nameInput","nameMsg","err","Name is required"),false;
    if(!rx.test(v)) return setV("nameInput","nameMsg","err","3–30 letters only"),false;
    setV("nameInput","nameMsg","ok","✓ Valid name"); return true;
}
function vPhone(alert=false){
    const v=g("phoneInput").value.trim(), rx=/^01[0125][0-9]{8}$/;
    if(!v)          return setV("phoneInput","phoneMsg","err","Phone is required"),false;
    if(!rx.test(v)) return setV("phoneInput","phoneMsg","err","Enter a valid Egyptian number"),false;
    setV("phoneInput","phoneMsg","ok","✓ Valid phone"); return true;
}
function vEmail(alert=false){
    const v=g("emailInput").value.trim(), rx=/^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if(!v){setV("emailInput","emailMsg","",""); return true;}
    if(rx.test(v)){setV("emailInput","emailMsg","ok","✓ Valid email"); return true;}
    setV("emailInput","emailMsg","err","Enter a valid email"); return false;
}

function setV(fid, mid, cls, msg){
    const f=g(fid), m=g(mid); if(!f||!m) return;
    f.classList.remove("field-err","field-ok");
    if(cls==="err") f.classList.add("field-err");
    if(cls==="ok")  f.classList.add("field-ok");
    m.className="vmsg "+(cls==="err"?"err":cls==="ok"?"ok":"");
    m.textContent=msg;
}

function clearValidation(){
    ["nameInput","phoneInput","emailInput"].forEach(id=>{
        const el=g(id); if(el){el.classList.remove("field-err","field-ok");}
    });
    ["nameMsg","phoneMsg","emailMsg"].forEach(id=>setV("",id,"",""));
}

/* live */
["nameInput","phoneInput","emailInput"].forEach(id=>{
    const el=g(id); if(el) el.addEventListener("input",()=>{
        if(id==="nameInput")  vName();
        if(id==="phoneInput") vPhone();
        if(id==="emailInput") vEmail();
    });
});


function g(id){return document.getElementById(id);}

function save(){localStorage.setItem("contacts",JSON.stringify(contacts));}

function clearForm(){
    ["nameInput","phoneInput","emailInput","addressInput","notesInput"].forEach(id=>{
        const el=g(id); if(el) el.value="";
    });
    g("groupInput").value="";
    g("favoriteInput").checked=false;
    g("emergencyInput").checked=false;
    clearValidation();
}

function resetModal(){
    clearForm();
    g("modalTitle").textContent="Add New Contact";
    g("saveBtn").classList.remove("d-none");
    g("updateBtn").classList.add("d-none");
    editIndex=null;
}

/* reset on close */
g("contactModal")?.addEventListener("hidden.bs.modal",()=>resetModal());

/* Blur background when modal opens/closes */
g("contactModal")?.addEventListener("show.bs.modal", () => {
    document.body.classList.add("modal-open-blur");
});

g("contactModal")?.addEventListener("hidden.bs.modal", () => {
    document.body.classList.remove("modal-open-blur");
});
